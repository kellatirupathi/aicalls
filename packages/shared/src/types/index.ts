// ===========================================
// Core Types and Interfaces
// ===========================================

// UUID Type
export type UUID = string;

// ===========================================
// Organization Types
// ===========================================
export interface Organization {
  id: UUID;
  name: string;
  slug: string;
  ownerUserId: UUID;
  createdAt: Date;
  updatedAt: Date;
}

// ===========================================
// User Types
// ===========================================
export type UserRole = 'admin' | 'recruiter' | 'operator';

export interface User {
  id: UUID;
  organizationId: UUID;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ===========================================
// Telephony Configuration Types
// ===========================================
export type TelephonyProvider = 'plivo' | 'exotel';

export type TelephonyConfigStatus = 'active' | 'inactive' | 'testing';

export interface TelephonyConfig {
  id: UUID;
  organizationId: UUID;
  provider: TelephonyProvider;
  displayName: string;
  isDefault: boolean;
  status: TelephonyConfigStatus;
  credentialsEncrypted: Record<string, string>;
  defaultFromNumber: string;
  createdAt: Date;
  updatedAt: Date;
}

// ===========================================
// Phone Number Types
// ===========================================
export type PhoneNumberCapabilities = 'voice' | 'sms' | 'both';

export interface PhoneNumber {
  id: UUID;
  organizationId: UUID;
  provider: TelephonyProvider;
  providerNumberId: string;
  phoneNumber: string;
  label: string;
  capabilities: PhoneNumberCapabilities[];
  isActive: boolean;
  isDefaultOutbound: boolean;
  assignedAgentId: UUID | null;
  createdAt: Date;
  updatedAt: Date;
}

// ===========================================
// Agent Types
// ===========================================
export type AgentStatus = 'draft' | 'active' | 'paused' | 'archived';

export type LLMProvider = 'openai' | 'anthropic' | 'google';
export type STTProvider = 'deepgram' | 'assemblyai' | 'whisper';
export type TTSProvider = 'elevenlabs' | 'amazon' | 'google';

export interface Agent {
  id: UUID;
  organizationId: UUID;
  name: string;
  slug: string;
  status: AgentStatus;
  welcomeMessage: string;
  systemPrompt: string;
  finalMessage: string;
  llmProvider: LLMProvider;
  llmModel: string;
  llmTemperature: number;
  llmMaxTokens: number;
  knowledgeBaseIds: UUID[];
  sttProvider: STTProvider;
  sttModel: string;
  sttKeywords: string[];
  languageCodes: string[];
  ttsProvider: TTSProvider;
  ttsModel: string;
  ttsVoiceId: string;
  ttsVoiceName: string;
  ttsBufferSize: number;
  ttsSpeedRate: number;
  ttsSimilarityBoost: number;
  ttsStability: number;
  ttsStyleExaggeration: number;
  responseRate: string;
  endpointingMs: number;
  linearDelayMs: number;
  generatePreciseTranscript: boolean;
  interruptAfterWordCount: number;
  userOnlineDetectionEnabled: boolean;
  userOnlineMessageDelaySeconds: number;
  userOnlinePrompt: string;
  telephonyProvider: TelephonyProvider;
  ambientNoise: string;
  noiseCancellationEnabled: boolean;
  voicemailDetectionEnabled: boolean;
  dtmfEnabled: boolean;
  autoRescheduleEnabled: boolean;
  callTimingRestrictionEnabled: boolean;
  hangupOnSilenceEnabled: boolean;
  hangupOnSilenceSeconds: number;
  callTimeoutSeconds: number;
  hangupPromptEnabled: boolean;
  hangupPromptText: string;
  analyticsWebhookUrl: string | null;
  summarizationEnabled: boolean;
  extractionEnabled: boolean;
  extractionPrompt: string | null;
  toolDefinitions: ToolDefinition[];
  inboundNumberId: UUID | null;
  createdAt: Date;
  updatedAt: Date;
}

// ===========================================
// Tool Definition Types
// ===========================================
export interface ToolDefinition {
  id: UUID;
  name: string;
  description: string;
  type: 'calendar_availability' | 'book_appointment' | 'transfer_call' | 'custom_function';
  functionName: string;
  parameters: ToolParameter[];
  enabled: boolean;
}

export interface ToolParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description: string;
  required: boolean;
  default?: any;
}

// ===========================================
// Campaign Types
// ===========================================
export type CampaignStatus = 'draft' | 'scheduled' | 'running' | 'paused' | 'completed' | 'archived';

export interface Campaign {
  id: UUID;
  organizationId: UUID;
  agentId: UUID;
  name: string;
  status: CampaignStatus;
  telephonyProvider: TelephonyProvider;
  telephonyConfigId: UUID;
  fromNumberId: UUID;
  maxRetries: number;
  retryDelayMinutes: number;
  callWindowStart: string;
  callWindowEnd: string;
  timezone: string;
  concurrencyLimit: number;
  summaryMode: string;
  totalStudents: number;
  queuedStudents: number;
  calledStudents: number;
  completedStudents: number;
  failedStudents: number;
  createdAt: Date;
  updatedAt: Date;
}

// ===========================================
// Student Types
// ===========================================
export type StudentStatus = 'pending' | 'queued' | 'calling' | 'completed' | 'failed' | 'retrying';

export interface Student {
  id: UUID;
  campaignId: UUID;
  externalRef: string | null;
  name: string;
  phone: string;
  email: string | null;
  metadataJson: Record<string, any>;
  latestStatus: StudentStatus;
  retryCount: number;
  lastQueuedAt: Date | null;
  lastCalledAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// ===========================================
// Batch Types
// ===========================================
export type BatchStatus = 'draft' | 'queued' | 'processing' | 'paused' | 'completed' | 'failed' | 'archived';

export interface Batch {
  id: UUID;
  organizationId: UUID;
  agentId: UUID;
  name: string;
  status: BatchStatus;
  telephonyProvider: TelephonyProvider;
  telephonyConfigId: UUID;
  fromNumberId: UUID;
  csvUploadId: UUID | null;
  concurrencyLimit: number;
  maxRetries: number;
  retryDelayMinutes: number;
  totalItems: number;
  processedItems: number;
  successfulItems: number;
  failedItems: number;
  createdAt: Date;
  updatedAt: Date;
}

// ===========================================
// Batch Item Types
// ===========================================
export type BatchItemStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'skipped';

export interface BatchItem {
  id: UUID;
  batchId: UUID;
  name: string;
  phone: string;
  email: string | null;
  metadataJson: Record<string, any>;
  status: BatchItemStatus;
  retryCount: number;
  lastCallId: UUID | null;
  createdAt: Date;
  updatedAt: Date;
}

// ===========================================
// Call Types
// ===========================================
export type CallDirection = 'inbound' | 'outbound';
export type CallStatus = 'initiated' | 'ringing' | 'answered' | 'streaming' | 'listening' | 'thinking' | 'speaking' | 'completed' | 'no_answer' | 'busy' | 'failed' | 'timed_out';
export type CallSubStatus = 'voicemail' | 'silence_timeout' | 'hangup' | 'error' | 'provider_error' | null;

export interface Call {
  id: UUID;
  organizationId: UUID;
  campaignId: UUID | null;
  batchId: UUID | null;
  studentId: UUID | null;
  agentId: UUID;
  telephonyProvider: TelephonyProvider;
  telephonyConfigId: UUID;
  providerCallId: string | null;
  providerSessionId: string | null;
  direction: CallDirection;
  status: CallStatus;
  subStatus: CallSubStatus;
  startedAt: Date | null;
  answeredAt: Date | null;
  endedAt: Date | null;
  durationSeconds: number | null;
  costEstimate: number | null;
  recordingStorageKey: string | null;
  recordingUrl: string | null;
  transcriptText: string | null;
  summaryText: string | null;
  extractedDataJson: Record<string, any> | null;
  errorCode: string | null;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// ===========================================
// Call Turn Types
// ===========================================
export type CallTurnSpeaker = 'assistant' | 'user' | 'system';

export interface CallTurn {
  id: UUID;
  callId: UUID;
  speaker: CallTurnSpeaker;
  sequence: number;
  text: string;
  startOffsetMs: number;
  endOffsetMs: number;
  createdAt: Date;
}

// ===========================================
// Recording Asset Types
// ===========================================
export interface RecordingAsset {
  id: UUID;
  callId: UUID;
  provider: TelephonyProvider;
  providerRecordingId: string | null;
  sourceUrl: string | null;
  storageKey: string;
  mimeType: string;
  durationSeconds: number | null;
  createdAt: Date;
}

// ===========================================
// Webhook Delivery Types
// ===========================================
export type WebhookDeliveryStatus = 'pending' | 'sent' | 'failed' | 'delivered';

export interface WebhookDelivery {
  id: UUID;
  callId: UUID;
  targetUrl: string;
  eventType: string;
  payloadJson: Record<string, any>;
  status: WebhookDeliveryStatus;
  attemptCount: number;
  lastAttemptAt: Date | null;
  createdAt: Date;
}

// ===========================================
// CSV Upload Types
// ===========================================
export interface CSVUpload {
  id: UUID;
  organizationId: UUID;
  filename: string;
  originalFilename: string;
  storageKey: string;
  mimeType: string;
  size: number;
  rowCount: number;
  processedCount: number;
  failedCount: number;
  status: 'uploaded' | 'processing' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

// ===========================================
// Knowledge Base Types
// ===========================================
export interface KnowledgeBase {
  id: UUID;
  organizationId: UUID;
  name: string;
  description: string | null;
  content: string;
  embeddingModel: string;
  vectorIndexName: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ===========================================
// API Response Types
// ===========================================
export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: APIError;
  message?: string;
}

export interface APIError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

// ===========================================
// WebSocket Types
// ===========================================
export type WebSocketMessageType = 
  | 'audio_frame'
  | 'transcript_segment'
  | 'transcript_final'
  | 'tts_audio'
  | 'call_status'
  | 'call_error'
  | 'call_ended'
  | 'provider_event';

export interface WebSocketMessage {
  type: WebSocketMessageType;
  callId: UUID;
  timestamp: number;
  data: any;
}

export interface AudioFrameMessage {
  type: 'audio_frame';
  callId: UUID;
  timestamp: number;
  data: {
    audio: string; // base64 encoded
    sampleRate: number;
    channels: number;
    bitsPerSample: number;
  };
}

export interface TranscriptSegmentMessage {
  type: 'transcript_segment';
  callId: UUID;
  timestamp: number;
  data: {
    text: string;
    isFinal: boolean;
    speaker: string;
    startTime: number;
    endTime: number;
  };
}

export interface TTSAudioMessage {
  type: 'tts_audio';
  callId: UUID;
  timestamp: number;
  data: {
    audio: string; // base64 encoded
    sampleRate: number;
    channels: number;
  };
}

// ===========================================
// Provider Webhook Types
// ===========================================
export interface PlivoStatusWebhook {
  call_uuid: string;
  call_status: string;
  from_number: string;
  to_number: string;
  event: string;
  timestamp: string;
}

export interface PlivoRecordingWebhook {
  call_uuid: string;
  recording_url: string;
  recording_id: string;
  recording_duration_ms: string;
  timestamp: string;
}

export interface ExotelStatusWebhook {
  CallSid: string;
  CallStatus: string;
  From: string;
  To: string;
  Event: string;
  Timestamp: string;
}

// ===========================================
// Settings Types
// ===========================================
export interface AISettings {
  openai: {
    apiKey: string;
    model: string;
    baseUrl: string;
  };
  deepgram: {
    apiKey: string;
    model: string;
    baseUrl: string;
  };
  elevenlabs: {
    apiKey: string;
    defaultVoiceId: string;
    defaultModel: string;
    baseUrl: string;
  };
}

export interface StorageSettings {
  provider: 'aws' | 'minio' | 'local';
  aws: {
    accessKeyId: string;
    secretAccessKey: string;
    region: string;
    bucketName: string;
    prefix: string;
  };
  minio: {
    endpoint: string;
    port: number;
    accessKey: string;
    secretKey: string;
    bucketName: string;
    useSSL: boolean;
  };
  local: {
    basePath: string;
  };
}

// ===========================================
// Dashboard Types
// ===========================================
export interface DashboardOverview {
  totalCalls: number;
  completionRate: number;
  avgDuration: number;
  callsThisWeek: number;
  activeCampaigns: number;
  pendingBatches: number;
}

export interface CallVolumeData {
  date: string;
  count: number;
}

export interface StatusBreakdown {
  status: CallStatus;
  count: number;
  percentage: number;
}

export interface RecentCall {
  id: UUID;
  studentName: string;
  phone: string;
  campaignName: string | null;
  batchName: string | null;
  agentName: string;
  durationSeconds: number | null;
  status: CallStatus;
  startedAt: Date | null;
}

// ===========================================
// Filter and Search Types
// ===========================================
export interface CallFilters {
  status?: CallStatus[];
  provider?: TelephonyProvider[];
  agentId?: UUID[];
  campaignId?: UUID[];
  batchId?: UUID[];
  dateRange?: {
    start: Date | null;
    end: Date | null;
  };
  search?: string;
}

export interface AgentFilters {
  status?: AgentStatus[];
  search?: string;
}

export interface CampaignFilters {
  status?: CampaignStatus[];
  search?: string;
}

export interface BatchFilters {
  status?: BatchStatus[];
  search?: string;
}

// ===========================================
// Sort Types
// ===========================================
export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  field: string;
  direction: SortDirection;
}

// ===========================================
// Validation Types
// ===========================================
export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

// ===========================================
// Job Queue Types
// ===========================================
export type JobType = 
  | 'campaign_dispatch'
  | 'call_attempt'
  | 'post_call_processing'
  | 'summary_generation'
  | 'extraction'
  | 'webhook_delivery'
  | 'csv_processing';

export interface JobData {
  type: JobType;
  payload: Record<string, any>;
  metadata: {
    organizationId: UUID;
    userId: UUID;
    timestamp: Date;
  };
}

// ===========================================
// Export Types
// ===========================================
export interface ExportRequest {
  id: UUID;
  organizationId: UUID;
  userId: UUID;
  type: 'calls' | 'campaigns' | 'batches' | 'students';
  filters: Record<string, any>;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  downloadUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}
