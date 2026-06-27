// ===========================================
// Agent Model
// ===========================================

import mongoose, { Document, Schema, Model } from 'mongoose';
import { IAgent } from '../../types';

// ===========================================
// Agent Interface
// ===========================================

export interface AgentDocument extends IAgent, Document {
  _id: string;
}

// ===========================================
// Agent Schema
// ===========================================

const AgentSchema: Schema<AgentDocument> = new Schema({
  organizationId: {
    type: String,
    required: [true, 'Organization ID is required'],
    ref: 'Organization',
  },
  name: {
    type: String,
    required: [true, 'Agent name is required'],
    trim: true,
    minlength: [2, 'Agent name must be at least 2 characters'],
    maxlength: [100, 'Agent name must be at most 100 characters'],
  },
  slug: {
    type: String,
    required: [true, 'Agent slug is required'],
    trim: true,
    lowercase: true,
    match: [/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'],
    minlength: [2, 'Agent slug must be at least 2 characters'],
    maxlength: [50, 'Agent slug must be at most 50 characters'],
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'paused', 'archived'],
    default: 'draft',
  },
  welcomeMessage: {
    type: String,
    default: 'Hello! I am your AI assistant. How can I help you today?',
  },
  systemPrompt: {
    type: String,
    required: [true, 'System prompt is required'],
    trim: true,
  },
  finalMessage: {
    type: String,
    default: 'Thank you for your time. Have a great day!',
  },
  // LLM Configuration
  llmProvider: {
    type: String,
    enum: ['openai', 'anthropic', 'google'],
    default: 'openai',
  },
  llmModel: {
    type: String,
    default: 'gpt-4o-mini',
  },
  llmTemperature: {
    type: Number,
    min: 0,
    max: 2,
    default: 0.7,
  },
  llmMaxTokens: {
    type: Number,
    min: 1,
    max: 32768,
    default: 4096,
  },
  knowledgeBaseIds: [{
    type: String,
    ref: 'KnowledgeBase',
  }],
  // STT Configuration
  sttProvider: {
    type: String,
    enum: ['deepgram', 'assemblyai', 'whisper'],
    default: 'deepgram',
  },
  sttModel: {
    type: String,
    default: 'nova-3',
  },
  sttKeywords: [{
    type: String,
    trim: true,
  }],
  languageCodes: [{
    type: String,
    trim: true,
  }],
  // TTS Configuration
  ttsProvider: {
    type: String,
    enum: ['elevenlabs', 'amazon', 'google'],
    default: 'elevenlabs',
  },
  ttsModel: {
    type: String,
    default: 'eleven_turbo_v2_5',
  },
  ttsVoiceId: {
    type: String,
    default: '21m00Tcm4TlvDq8ikWAM',
  },
  ttsVoiceName: {
    type: String,
    default: 'Rachel',
  },
  ttsBufferSize: {
    type: Number,
    min: 1,
    default: 2048,
  },
  ttsSpeedRate: {
    type: Number,
    min: 0.1,
    max: 2,
    default: 1.0,
  },
  ttsSimilarityBoost: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.75,
  },
  ttsStability: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.5,
  },
  ttsStyleExaggeration: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.1,
  },
  // Engine Configuration
  responseRate: {
    type: String,
    enum: ['immediate', 'normal', 'slow', 'very_slow'],
    default: 'normal',
  },
  endpointingMs: {
    type: Number,
    min: 0,
    max: 10000,
    default: 1500,
  },
  linearDelayMs: {
    type: Number,
    min: 0,
    max: 10000,
    default: 500,
  },
  generatePreciseTranscript: {
    type: Boolean,
    default: true,
  },
  interruptAfterWordCount: {
    type: Number,
    min: 1,
    max: 50,
    default: 5,
  },
  userOnlineDetectionEnabled: {
    type: Boolean,
    default: false,
  },
  userOnlineMessageDelaySeconds: {
    type: Number,
    min: 0,
    max: 60,
    default: 3,
  },
  userOnlinePrompt: {
    type: String,
    trim: true,
  },
  // Call Configuration
  telephonyProvider: {
    type: String,
    enum: ['plivo', 'exotel'],
    default: 'plivo',
  },
  ambientNoise: {
    type: String,
    enum: ['none', 'office', 'street', 'cafe', 'home'],
  },
  noiseCancellationEnabled: {
    type: Boolean,
    default: false,
  },
  voicemailDetectionEnabled: {
    type: Boolean,
    default: false,
  },
  dtmfEnabled: {
    type: Boolean,
    default: false,
  },
  autoRescheduleEnabled: {
    type: Boolean,
    default: false,
  },
  callTimingRestrictionEnabled: {
    type: Boolean,
    default: false,
  },
  hangupOnSilenceEnabled: {
    type: Boolean,
    default: false,
  },
  hangupOnSilenceSeconds: {
    type: Number,
    min: 5,
    max: 300,
    default: 30,
  },
  callTimeoutSeconds: {
    type: Number,
    min: 30,
    max: 3600,
    default: 300,
  },
  hangupPromptEnabled: {
    type: Boolean,
    default: false,
  },
  hangupPromptText: {
    type: String,
    trim: true,
  },
  // Analytics Configuration
  analyticsWebhookUrl: {
    type: String,
    trim: true,
  },
  summarizationEnabled: {
    type: Boolean,
    default: false,
  },
  extractionEnabled: {
    type: Boolean,
    default: false,
  },
  extractionPrompt: {
    type: String,
    trim: true,
  },
  // Inbound Configuration
  inboundNumberId: {
    type: String,
    ref: 'PhoneNumber',
  },
  // Telephony Config Reference
  telephonyConfigId: {
    type: String,
    ref: 'TelephonyConfig',
  },
  // Creator Reference
  creatorId: {
    type: String,
    ref: 'User',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: { createdAt: true, updatedAt: true },
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ===========================================
// Indexes
// ===========================================

AgentSchema.index({ organizationId: 1 });
AgentSchema.index({ slug: 1 });
AgentSchema.index({ organizationId: 1, slug: 1 }, { unique: true });
AgentSchema.index({ status: 1 });
AgentSchema.index({ telephonyProvider: 1 });

// ===========================================
// Pre-save Hooks
// ===========================================

AgentSchema.pre<AgentDocument>('save', function (next) {
  if (this.isModified('name') && !this.isModified('slug')) {
    // Generate slug from name if not provided
    this.slug = this.name
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
  }
  next();
});

// ===========================================
// Instance Methods
// ===========================================

AgentSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return {
    ...obj,
    id: obj._id,
  };
};

// ===========================================
// Static Methods
// ===========================================

AgentSchema.statics.findBySlug = async function (slug: string, organizationId: string) {
  return this.findOne({ slug, organizationId });
};

AgentSchema.statics.findByOrganization = async function (organizationId: string) {
  return this.find({ organizationId }).sort({ createdAt: -1 });
};

AgentSchema.statics.findActiveByOrganization = async function (organizationId: string) {
  return this.find({ organizationId, status: 'active' }).sort({ createdAt: -1 });
};

// ===========================================
// Model
// ===========================================

const Agent: Model<AgentDocument> = mongoose.model<AgentDocument>('Agent', AgentSchema);

export default Agent;
