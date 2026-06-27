// ===========================================
// Job Queue System
// ===========================================

import { Queue, Worker, Job } from 'bull';
import { getConfig } from '@voice-screening/config';
import logger from '../utils/logger';
import { JobType, JobStatus } from '@voice-screening/shared';

const config = getConfig();

// ===========================================
// Queue Configuration
// ===========================================

interface QueueConfig {
  name: string;
  concurrency: number;
  limiter: {
    max: number;
    duration: number;
  };
}

const queueConfigs: Record<JobType, QueueConfig> = {
  campaign_dispatch: {
    name: 'campaign_dispatch',
    concurrency: 5,
    limiter: {
      max: 10,
      duration: 1000,
    },
  },
  call_attempt: {
    name: 'call_attempt',
    concurrency: 10,
    limiter: {
      max: 20,
      duration: 1000,
    },
  },
  post_call_processing: {
    name: 'post_call_processing',
    concurrency: 5,
    limiter: {
      max: 10,
      duration: 1000,
    },
  },
  summary_generation: {
    name: 'summary_generation',
    concurrency: 3,
    limiter: {
      max: 5,
      duration: 1000,
    },
  },
  extraction: {
    name: 'extraction',
    concurrency: 3,
    limiter: {
      max: 5,
      duration: 1000,
    },
  },
  webhook_delivery: {
    name: 'webhook_delivery',
    concurrency: 5,
    limiter: {
      max: 20,
      duration: 1000,
    },
  },
  csv_processing: {
    name: 'csv_processing',
    concurrency: 2,
    limiter: {
      max: 5,
      duration: 1000,
    },
  },
};

// ===========================================
// Queue Instances
// ===========================================

const queues: Record<JobType, Queue> = {} as Record<JobType, Queue>;

// ===========================================
// Initialize Queues
// ===========================================

export async function initializeQueues(): Promise<void> {
  try {
    logger.info('Initializing job queues...');

    // Create Redis connection options
    const redisOptions = {
      redis: {
        url: config.REDIS_URL,
        ...(config.NODE_ENV === 'production' && {
          tls: {},
          rejectUnauthorized: false,
        }),
      },
      limiter: {
        max: 100,
        duration: 1000,
      },
      settings: {
        maxStalledCount: 3,
        guardInterval: 30000,
        drainDelay: 5,
      },
    };

    // Initialize each queue
    for (const [type, queueConfig] of Object.entries(queueConfigs)) {
      const queue = new Queue(queueConfig.name, {
        ...redisOptions,
        limiter: queueConfig.limiter,
        defaultJobOptions: {
          removeOnComplete: true,
          removeOnFail: false,
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 1000,
          },
        },
      });

      // Set concurrency
      queue.process(queueConfig.concurrency);

      // Store queue
      queues[type as JobType] = queue;

      // Queue event listeners
      queue.on('completed', (job: Job) => {
        logger.info(`Job completed: ${job.queue.name} - ${job.id}`);
      });

      queue.on('failed', (job: Job | undefined, error: Error) => {
        logger.error(`Job failed: ${job?.queue.name} - ${job?.id}: ${error.message}`);
      });

      queue.on('stalled', (job: Job) => {
        logger.warn(`Job stalled: ${job.queue.name} - ${job.id}`);
      });

      queue.on('progress', (job: Job, progress: number) => {
        logger.debug(`Job progress: ${job.queue.name} - ${job.id}: ${progress}%`);
      });

      logger.info(`Queue initialized: ${queueConfig.name} (concurrency: ${queueConfig.concurrency})`);
    }

    logger.info('All job queues initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize job queues:', error);
    throw error;
  }
}

// ===========================================
// Get Queue
// ===========================================

export function getQueue(type: JobType): Queue {
  const queue = queues[type];
  if (!queue) {
    throw new Error(`Queue not found: ${type}`);
  }
  return queue;
}

// ===========================================
// Queue Operations
// ===========================================

/**
 * Add a job to a queue
 */
export async function addJob<T = any>(
  type: JobType,
  data: T,
  options: {
    priority?: 'high' | 'normal' | 'low';
    delay?: number;
    jobId?: string;
    metadata?: Record<string, any>;
  } = {}
): Job {
  try {
    const queue = getQueue(type);
    
    const jobOptions = {
      priority: options.priority === 'high' ? 'high' : options.priority === 'low' ? 'low' : 'normal',
      delay: options.delay || 0,
      jobId: options.jobId || undefined,
      ...(options.metadata && { metadata: options.metadata }),
    };

    const job = await queue.add(data, jobOptions);
    
    logger.info(`Job added to queue: ${type} - ${job.id}`);
    
    return job;
  } catch (error) {
    logger.error(`Failed to add job to queue ${type}:`, error);
    throw error;
  }
}

/**
 * Get job by ID
 */
export async function getJob(queueType: JobType, jobId: string): Promise<Job | null> {
  try {
    const queue = getQueue(queueType);
    return await queue.getJob(jobId);
  } catch (error) {
    logger.error(`Failed to get job ${jobId} from queue ${queueType}:`, error);
    return null;
  }
}

/**
 * Get job count by status
 */
export async function getJobCounts(queueType: JobType): Promise<Record<JobStatus, number>> {
  try {
    const queue = getQueue(queueType);
    const counts = await queue.getJobCounts();
    
    return {
      pending: counts.waiting || 0,
      processing: counts.active || 0,
      completed: counts.completed || 0,
      failed: counts.failed || 0,
      delayed: counts.delayed || 0,
    } as Record<JobStatus, number>;
  } catch (error) {
    logger.error(`Failed to get job counts for queue ${queueType}:`, error);
    return {
      pending: 0,
      processing: 0,
      completed: 0,
      failed: 0,
      delayed: 0,
    };
  }
}

/**
 * Get all queue statistics
 */
export async function getAllQueueStats(): Promise<Record<JobType, Record<JobStatus, number>>> {
  const stats: Record<JobType, Record<JobStatus, number>> = {} as Record<JobType, Record<JobStatus, number>>;
  
  for (const type of Object.keys(queueConfigs) as JobType[]) {
    stats[type] = await getJobCounts(type);
  }
  
  return stats;
}

/**
 * Clean up completed jobs
 */
export async function cleanupCompletedJobs(queueType: JobType, maxAge: number = 86400): Promise<number> {
  try {
    const queue = getQueue(queueType);
    const jobs = await queue.getCompleted();
    
    let cleanedUp = 0;
    const now = Date.now();
    
    for (const job of jobs) {
      if (job.finishedOn && now - job.finishedOn > maxAge * 1000) {
        await job.remove();
        cleanedUp++;
      }
    }
    
    logger.info(`Cleaned up ${cleanedUp} completed jobs from queue ${queueType}`);
    return cleanedUp;
  } catch (error) {
    logger.error(`Failed to cleanup completed jobs from queue ${queueType}:`, error);
    return 0;
  }
}

/**
 * Retry failed jobs
 */
export async function retryFailedJobs(queueType: JobType): Promise<number> {
  try {
    const queue = getQueue(queueType);
    const jobs = await queue.getFailed();
    
    let retried = 0;
    
    for (const job of jobs) {
      await job.retry();
      retried++;
    }
    
    logger.info(`Retried ${retried} failed jobs from queue ${queueType}`);
    return retried;
  } catch (error) {
    logger.error(`Failed to retry failed jobs from queue ${queueType}:`, error);
    return 0;
  }
}

// ===========================================
// Worker Registration
// ===========================================

/**
 * Register a worker for a queue
 */
export function registerWorker(
  queueType: JobType,
  processor: (job: Job) => Promise<void>,
  concurrency: number = 1
): Worker {
  try {
    const queue = getQueue(queueType);
    const worker = new Worker(queue.name, processor, {
      connection: queue.client,
      concurrency,
    });

    worker.on('completed', (job: Job) => {
      logger.info(`Worker completed job: ${queueType} - ${job.id}`);
    });

    worker.on('failed', (job: Job | undefined, error: Error) => {
      logger.error(`Worker failed job: ${queueType} - ${job?.id}: ${error.message}`);
    });

    logger.info(`Worker registered for queue: ${queueType} (concurrency: ${concurrency})`);
    return worker;
  } catch (error) {
    logger.error(`Failed to register worker for queue ${queueType}:`, error);
    throw error;
  }
}

// ===========================================
// Queue Health Check
// ===========================================

export async function checkQueueHealth(): Promise<boolean> {
  try {
    for (const type of Object.keys(queueConfigs) as JobType[]) {
      const queue = getQueue(type);
      await queue.isReady();
    }
    return true;
  } catch (error) {
    logger.error('Queue health check failed:', error);
    return false;
  }
}

// ===========================================
// Export
// ===========================================

export {
  queues,
  queueConfigs,
};

export default {
  initializeQueues,
  getQueue,
  addJob,
  getJob,
  getJobCounts,
  getAllQueueStats,
  cleanupCompletedJobs,
  retryFailedJobs,
  registerWorker,
  checkQueueHealth,
};
