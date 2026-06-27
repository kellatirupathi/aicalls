// ===========================================
// Server Types
// ===========================================

import { Request } from 'express';
import { UserRole, UUID } from '@voice-screening/shared';

// ===========================================
// Request Types
// ===========================================

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: UUID;
        organizationId: UUID;
        email: string;
        role: UserRole;
      };
      validatedData?: any;
      file?: Express.Multer.File;
      files?: Express.Multer.File[];
    }
  }
}

// ===========================================
// Authentication Types
// ===========================================

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends LoginCredentials {
  name: string;
  organizationName: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: {
    id: UUID;
    name: string;
    email: string;
    role: UserRole;
    organizationId: UUID;
  };
}

// ===========================================
// Database Model Types (for Mongoose)
// ===========================================

// These types are used for Mongoose models and may differ slightly from the shared types
// to accommodate MongoDB-specific features

export interface IOrganization {
  _id: UUID;
  name: string;
  slug: string;
  ownerUserId: UUID;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUser {
  _id: UUID;
  organizationId: UUID;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITelephonyConfig {
  _id: UUID;
  organizationId: UUID;
  provider: 'plivo' | 'exotel';
  displayName: string;
  isDefault: boolean;
  status: 'active' | 'inactive' | 'testing';
  credentialsEncrypted: Record<string, string>;
  defaultFromNumber: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPhoneNumber {
  _id: UUID;
  organizationId: UUID;
  provider: 'plivo' | 'exotel';
  providerNumberId: string;
  phoneNumber: string;
  label: string;
  capabilities: ('voice' | 'sms' | 'both')[];
  isActive: boolean;
  isDefaultOutbound: boolean;
  assignedAgentId: UUID | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAgent {
  _id: UUID;
  organizationId: UUID;
  name: string;
  slug: string;
  status: 'draft' | 'active' | 'paused' | 'archived';
  welcomeMessage: string;
  systemPrompt: string;
  finalMessage: string;
  llmProvider: 'openai' | 'anthropic' | 'google';
  llmModel: string;
  llmTemperature: number;
  llmMaxTokens: number;
  knowledgeBaseIds: UUID[];
  sttProvider: 'deepgram' | 'assemblyai' | 'whisper';
  sttModel: string;
  sttKeywords: string[];
  languageCodes: string[];
  ttsProvider: 'elevenlabs' | 'amazon' | 'google';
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
  userOnlinePrompt: string | null;
  telephonyProvider: 'plivo' | 'exotel';
  ambientNoise: string | null;
  noiseCancellationEnabled: boolean;
  voicemailDetectionEnabled: boolean;
  dtmfEnabled: boolean;
  autoRescheduleEnabled: boolean;
  callTimingRestrictionEnabled: boolean;
  hangupOnSilenceEnabled: boolean;
  hangupOnSilenceSeconds: number;
  callTimeoutSeconds: number;
  hangupPromptEnabled: boolean;
  hangupPromptText: string | null;
  analyticsWebhookUrl: string | null;
  summarizationEnabled: boolean;
  extractionEnabled: boolean;
  extractionPrompt: string | null;
  inboundNumberId: UUID | null;
  createdAt: Date;
  updatedAt: Date;
}

// ===========================================
// Service Types
// ===========================================

export interface ServiceOptions {
  organizationId: UUID;
  userId?: UUID;
}

export interface PaginatedServiceResult<T> {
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

export interface ServiceFilter {
  search?: string;
  status?: string | string[];
  dateRange?: {
    start: Date | null;
    end: Date | null;
  };
  [key: string]: any;
}

export interface ServiceSort {
  field: string;
  direction: 'asc' | 'desc';
}

// ===========================================
// WebSocket Types
// ===========================================

export interface WebSocketClient {
  id: string;
  callId: UUID;
  socket: WebSocket;
  connectedAt: Date;
  lastActivityAt: Date;
}

export interface WebSocketMessage {
  type: string;
  callId: UUID;
  timestamp: number;
  data: any;
}

// ===========================================
// Job Queue Types
// ===========================================

export interface JobPayload {
  type: string;
  data: any;
  metadata: {
    organizationId: UUID;
    userId?: UUID;
    timestamp: Date;
  };
}

export interface JobResult {
  success: boolean;
  data?: any;
  error?: string;
  timestamp: Date;
}

// ===========================================
// Storage Types
// ===========================================

export interface StorageUploadResult {
  success: boolean;
  key: string;
  url: string;
  size: number;
  mimeType: string;
  error?: string;
}

export interface StorageDownloadResult {
  success: boolean;
  data?: Buffer;
  url?: string;
  error?: string;
}

// ===========================================
// Provider Types
// ===========================================

export interface ProviderConfig {
  provider: 'plivo' | 'exotel';
  credentials: Record<string, string>;
  defaultNumber?: string;
}

export interface CallInitiationResult {
  success: boolean;
  callId: UUID;
  providerCallId: string;
  providerSessionId?: string;
  error?: string;
}

export interface CallStatusResult {
  success: boolean;
  status: string;
  subStatus?: string;
  durationSeconds?: number;
  error?: string;
}

// ===========================================
// Export
// ===========================================

export * from '@voice-screening/shared';
