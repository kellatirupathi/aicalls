// ===========================================
// Configuration Management
// ===========================================

import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

// ===========================================
// Configuration Schema
// ===========================================

const ConfigSchema = z.object({
  // Application
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  SERVER_URL: z.string().url().default('http://localhost:3000'),
  APP_URL: z.string().url().default('http://localhost:5173'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  ENCRYPTION_KEY: z.string().length(32, 'ENCRYPTION_KEY must be exactly 32 characters'),

  // Database
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),

  // Telephony - Plivo
  PLIVO_AUTH_ID: z.string().optional(),
  PLIVO_AUTH_TOKEN: z.string().optional(),
  PLIVO_DEFAULT_NUMBER: z.string().optional(),

  // Telephony - Exotel
  EXOTEL_ACCOUNT_SID: z.string().optional(),
  EXOTEL_API_KEY: z.string().optional(),
  EXOTEL_API_TOKEN: z.string().optional(),
  EXOTEL_SUBDOMAIN: z.string().optional(),
  EXOTEL_APP_ID: z.string().optional(),
  EXOTEL_DEFAULT_NUMBER: z.string().optional(),

  // AI Services - OpenAI
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default('gpt-4o-mini'),
  OPENAI_BASE_URL: z.string().url().default('https://api.openai.com/v1'),

  // AI Services - Deepgram
  DEEPGRAM_API_KEY: z.string().optional(),
  DEEPGRAM_MODEL: z.string().default('nova-3'),
  DEEPGRAM_BASE_URL: z.string().url().default('https://api.deepgram.com/v1'),

  // AI Services - ElevenLabs
  ELEVENLABS_API_KEY: z.string().optional(),
  ELEVENLABS_DEFAULT_VOICE_ID: z.string().optional(),
  ELEVENLABS_DEFAULT_MODEL: z.string().default('eleven_turbo_v2_5'),
  ELEVENLABS_BASE_URL: z.string().url().default('https://api.elevenlabs.io/v1'),

  // Storage - AWS S3
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  AWS_REGION: z.string().default('ap-south-1'),
  AWS_BUCKET_NAME: z.string().optional(),
  AWS_BUCKET_PREFIX: z.string().default('prod'),

  // Storage - MinIO (Development)
  MINIO_ENDPOINT: z.string().default('localhost'),
  MINIO_PORT: z.coerce.number().default(9000),
  MINIO_ACCESS_KEY: z.string().default('minioadmin'),
  MINIO_SECRET_KEY: z.string().default('minioadmin'),
  MINIO_BUCKET_NAME: z.string().default('voice-screening-recordings'),
  MINIO_USE_SSL: z.coerce.boolean().default(false),

  // Application Settings
  DEFAULT_CALL_WINDOW_START: z.string().default('09:00'),
  DEFAULT_CALL_WINDOW_END: z.string().default('21:00'),
  DEFAULT_TIMEZONE: z.string().default('Asia/Kolkata'),
  DEFAULT_MAX_RETRIES: z.coerce.number().default(3),
  DEFAULT_RETRY_DELAY_MINUTES: z.coerce.number().default(5),
  DEFAULT_CALL_TIMEOUT_SECONDS: z.coerce.number().default(300),
  DEFAULT_HANGUP_ON_SILENCE_SECONDS: z.coerce.number().default(30),

  // Logging
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug', 'trace']).default('debug'),
  LOG_FORMAT: z.enum(['json', 'pretty']).default('json'),

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(100),

  // CORS
  CORS_ORIGIN: z.string().optional()
});

// ===========================================
// Configuration Type
// ===========================================

export type Config = z.infer<typeof ConfigSchema>;

// ===========================================
// Configuration Instance
// ===========================================

let config: Config;

try {
  config = ConfigSchema.parse(process.env);
} catch (error) {
  console.error('Configuration validation error:', error);
  throw new Error('Invalid configuration. Please check your environment variables.');
}

// ===========================================
// Helper Functions
// ===========================================

export function getConfig(): Config {
  return config;
}

export function isDevelopment(): boolean {
  return config.NODE_ENV === 'development';
}

export function isProduction(): boolean {
  return config.NODE_ENV === 'production';
}

export function isTest(): boolean {
  return config.NODE_ENV === 'test';
}

// ===========================================
// Provider Configuration Helpers
// ===========================================

export function getPlivoConfig() {
  return {
    authId: config.PLIVO_AUTH_ID,
    authToken: config.PLIVO_AUTH_TOKEN,
    defaultNumber: config.PLIVO_DEFAULT_NUMBER
  };
}

export function getExotelConfig() {
  return {
    accountSid: config.EXOTEL_ACCOUNT_SID,
    apiKey: config.EXOTEL_API_KEY,
    apiToken: config.EXOTEL_API_TOKEN,
    subdomain: config.EXOTEL_SUBDOMAIN,
    appId: config.EXOTEL_APP_ID,
    defaultNumber: config.EXOTEL_DEFAULT_NUMBER
  };
}

export function getOpenAIConfig() {
  return {
    apiKey: config.OPENAI_API_KEY,
    model: config.OPENAI_MODEL,
    baseUrl: config.OPENAI_BASE_URL
  };
}

export function getDeepgramConfig() {
  return {
    apiKey: config.DEEPGRAM_API_KEY,
    model: config.DEEPGRAM_MODEL,
    baseUrl: config.DEEPGRAM_BASE_URL
  };
}

export function getElevenLabsConfig() {
  return {
    apiKey: config.ELEVENLABS_API_KEY,
    defaultVoiceId: config.ELEVENLABS_DEFAULT_VOICE_ID,
    defaultModel: config.ELEVENLABS_DEFAULT_MODEL,
    baseUrl: config.ELEVENLABS_BASE_URL
  };
}

export function getStorageConfig() {
  if (isDevelopment()) {
    return {
      provider: 'minio' as const,
      minio: {
        endpoint: config.MINIO_ENDPOINT,
        port: config.MINIO_PORT,
        accessKey: config.MINIO_ACCESS_KEY,
        secretKey: config.MINIO_SECRET_KEY,
        bucketName: config.MINIO_BUCKET_NAME,
        useSSL: config.MINIO_USE_SSL
      }
    };
  }
  
  return {
    provider: 'aws' as const,
    aws: {
      accessKeyId: config.AWS_ACCESS_KEY_ID,
      secretAccessKey: config.AWS_SECRET_ACCESS_KEY,
      region: config.AWS_REGION,
      bucketName: config.AWS_BUCKET_NAME,
      prefix: config.AWS_BUCKET_PREFIX
    }
  };
}

// ===========================================
// Database Configuration
// ===========================================

export function getDatabaseConfig() {
  return {
    url: config.DATABASE_URL,
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true
    }
  };
}

export function getRedisConfig() {
  return {
    url: config.REDIS_URL,
    options: {
      retryStrategy: (times: number) => Math.min(times * 100, 5000)
    }
  };
}

// ===========================================
// Export Configuration
// ===========================================

export default config;
export { ConfigSchema };
