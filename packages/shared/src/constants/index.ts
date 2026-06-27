// ===========================================
// Application Constants
// ===========================================

// ===========================================
// Provider Constants
// ===========================================
export const TELEPHONY_PROVIDERS = ['plivo', 'exotel'] as const;
export const LLM_PROVIDERS = ['openai', 'anthropic', 'google'] as const;
export const STT_PROVIDERS = ['deepgram', 'assemblyai', 'whisper'] as const;
export const TTS_PROVIDERS = ['elevenlabs', 'amazon', 'google'] as const;

// ===========================================
// Status Constants
// ===========================================
export const CALL_STATUSES = [
  'initiated',
  'ringing', 
  'answered',
  'streaming',
  'listening',
  'thinking',
  'speaking',
  'completed',
  'no_answer',
  'busy',
  'failed',
  'timed_out'
] as const;

export const CALL_SUB_STATUSES = [
  'voicemail',
  'silence_timeout',
  'hangup',
  'error',
  'provider_error',
  null
] as const;

export const AGENT_STATUSES = ['draft', 'active', 'paused', 'archived'] as const;
export const CAMPAIGN_STATUSES = ['draft', 'scheduled', 'running', 'paused', 'completed', 'archived'] as const;
export const BATCH_STATUSES = ['draft', 'queued', 'processing', 'paused', 'completed', 'failed', 'archived'] as const;
export const BATCH_ITEM_STATUSES = ['pending', 'processing', 'completed', 'failed', 'skipped'] as const;
export const STUDENT_STATUSES = ['pending', 'queued', 'calling', 'completed', 'failed', 'retrying'] as const;

// ===========================================
// Default Values
// ===========================================
export const DEFAULT_VALUES = {
  // Call settings
  CALL_TIMEOUT_SECONDS: 300,
  HANGUP_ON_SILENCE_SECONDS: 30,
  MAX_RETRIES: 3,
  RETRY_DELAY_MINUTES: 5,
  
  // Call window (IST)
  CALL_WINDOW_START: '09:00',
  CALL_WINDOW_END: '21:00',
  TIMEZONE: 'Asia/Kolkata',
  
  // LLM settings
  LLM_TEMPERATURE: 0.7,
  LLM_MAX_TOKENS: 4096,
  LLM_MODEL: 'gpt-4o-mini',
  
  // STT settings
  STT_MODEL: 'nova-3',
  STT_KEYWORDS: [] as string[],
  LANGUAGE_CODES: ['en-IN', 'en-US'],
  
  // TTS settings
  TTS_MODEL: 'eleven_turbo_v2_5',
  TTS_VOICE_ID: '21m00Tcm4TlvDq8ikWAM',
  TTS_VOICE_NAME: 'Rachel',
  TTS_BUFFER_SIZE: 2048,
  TTS_SPEED_RATE: 1.0,
  TTS_SIMILARITY_BOOST: 0.75,
  TTS_STABILITY: 0.5,
  TTS_STYLE_EXAGGERATION: 0.1,
  
  // Engine settings
  RESPONSE_RATE: 'normal',
  ENDPOINTING_MS: 1500,
  LINEAR_DELAY_MS: 500,
  GENERATE_PRECISE_TRANSCRIPT: true,
  INTERRUPT_AFTER_WORD_COUNT: 5,
  
  // Concurrency
  CONCURRENCY_LIMIT: 10,
  
  // Pagination
  PAGINATION_LIMIT: 20,
  PAGINATION_PAGE: 1
};

// ===========================================
// Response Rate Options
// ===========================================
export const RESPONSE_RATE_OPTIONS = [
  { value: 'immediate', label: 'Immediate' },
  { value: 'normal', label: 'Normal' },
  { value: 'slow', label: 'Slow' },
  { value: 'very_slow', label: 'Very Slow' }
] as const;

// ===========================================
// Ambient Noise Options
// ===========================================
export const AMBIENT_NOISE_OPTIONS = [
  { value: 'none', label: 'None' },
  { value: 'office', label: 'Office' },
  { value: 'street', label: 'Street' },
  { value: 'cafe', label: 'Cafe' },
  { value: 'home', label: 'Home' }
] as const;

// ===========================================
// Summary Style Options
// ===========================================
export const SUMMARY_STYLE_OPTIONS = [
  { value: 'concise', label: 'Concise' },
  { value: 'detailed', label: 'Detailed' },
  { value: 'bullet_points', label: 'Bullet Points' },
  { value: 'narrative', label: 'Narrative' }
] as const;

// ===========================================
// Language Options
// ===========================================
export const LANGUAGE_OPTIONS = [
  { value: 'en-IN', label: 'English (India)' },
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'hi-IN', label: 'Hindi (India)' },
  { value: 'ta-IN', label: 'Tamil (India)' },
  { value: 'te-IN', label: 'Telugu (India)' },
  { value: 'bn-IN', label: 'Bengali (India)' },
  { value: 'mr-IN', label: 'Marathi (India)' },
  { value: 'gu-IN', label: 'Gujarati (India)' },
  { value: 'kn-IN', label: 'Kannada (India)' },
  { value: 'ml-IN', label: 'Malayalam (India)' },
  { value: 'pa-IN', label: 'Punjabi (India)' }
] as const;

// ===========================================
// Voice Options (ElevenLabs)
// ===========================================
export const ELEVENLABS_VOICE_OPTIONS = [
  { value: '21m00Tcm4TlvDq8ikWAM', label: 'Rachel', gender: 'female' },
  { value: 'AZ15nqRpXQlqj1r29J6K', label: 'Drew', gender: 'male' },
  { value: 'ExavITQu4vr4xnSDxMaE', label: 'Clyde', gender: 'male' },
  { value: 'MF3mGyEYCl7XYWbVXM4K', label: 'Domi', gender: 'female' },
  { value: 'TX3LPaxmHKxFdv7VOQHJ', label: 'Dave', gender: 'male' },
  { value: 'Jbfp35BqFQqz3z6ZYXqX', label: 'Fin', gender: 'female' },
  { value: 'GnTHp3p2Y3xj75rWx4Aq', label: 'Sara', gender: 'female' },
  { value: 'Jl3XFx3p3Z5532xX8X1p', label: 'Antoni', gender: 'male' },
  { value: 'D38z7JQ59b1vZL4X2Jp3', label: 'Thomas', gender: 'male' },
  { value: '9K4xXJp3xZ6x3x3xXJp3', label: 'Charlie', gender: 'male' },
  { value: '29XjB2Y6Y6Y6Y6Y6Y6Y6', label: 'Emily', gender: 'female' }
] as const;

// ===========================================
// Model Options
// ===========================================
export const OPENAI_MODEL_OPTIONS = [
  { value: 'gpt-4o-mini', label: 'GPT-4o Mini', context: 128000 },
  { value: 'gpt-4o', label: 'GPT-4o', context: 128000 },
  { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo', context: 16384 }
] as const;

export const DEEPGRAM_MODEL_OPTIONS = [
  { value: 'nova-3', label: 'Nova 3', languages: ['en', 'hi', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'ml', 'pa'] },
  { value: 'nova-2', label: 'Nova 2', languages: ['en'] },
  { value: 'enhanced', label: 'Enhanced', languages: ['en'] }
] as const;

export const ELEVENLABS_MODEL_OPTIONS = [
  { value: 'eleven_turbo_v2_5', label: 'Turbo v2.5', speed: 'fast' },
  { value: 'eleven_turbo_v2', label: 'Turbo v2', speed: 'fast' },
  { value: 'eleven_multilingual_v2', label: 'Multilingual v2', speed: 'normal' },
  { value: 'eleven_monolingual_v1', label: 'Monolingual v1', speed: 'normal' }
] as const;

// ===========================================
// Error Codes
// ===========================================
export const ERROR_CODES = {
  // Authentication
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  
  // Validation
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_PHONE_NUMBER: 'INVALID_PHONE_NUMBER',
  INVALID_EMAIL: 'INVALID_EMAIL',
  
  // Not Found
  NOT_FOUND: 'NOT_FOUND',
  AGENT_NOT_FOUND: 'AGENT_NOT_FOUND',
  CAMPAIGN_NOT_FOUND: 'CAMPAIGN_NOT_FOUND',
  BATCH_NOT_FOUND: 'BATCH_NOT_FOUND',
  CALL_NOT_FOUND: 'CALL_NOT_FOUND',
  STUDENT_NOT_FOUND: 'STUDENT_NOT_FOUND',
  NUMBER_NOT_FOUND: 'NUMBER_NOT_FOUND',
  
  // Provider Errors
  PROVIDER_NOT_CONFIGURED: 'PROVIDER_NOT_CONFIGURED',
  PROVIDER_CONNECTION_FAILED: 'PROVIDER_CONNECTION_FAILED',
  PROVIDER_API_ERROR: 'PROVIDER_API_ERROR',
  
  // Telephony Errors
  CALL_INITIATION_FAILED: 'CALL_INITIATION_FAILED',
  CALL_ALREADY_ACTIVE: 'CALL_ALREADY_ACTIVE',
  
  // AI Service Errors
  AI_SERVICE_NOT_CONFIGURED: 'AI_SERVICE_NOT_CONFIGURED',
  AI_SERVICE_API_ERROR: 'AI_SERVICE_API_ERROR',
  
  // Storage Errors
  STORAGE_NOT_CONFIGURED: 'STORAGE_NOT_CONFIGURED',
  STORAGE_UPLOAD_FAILED: 'STORAGE_UPLOAD_FAILED',
  
  // Queue Errors
  QUEUE_ERROR: 'QUEUE_ERROR',
  JOB_FAILED: 'JOB_FAILED',
  
  // CSV Errors
  CSV_PARSING_ERROR: 'CSV_PARSING_ERROR',
  CSV_VALIDATION_ERROR: 'CSV_VALIDATION_ERROR',
  
  // General
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  BAD_REQUEST: 'BAD_REQUEST',
  FORBIDDEN: 'FORBIDDEN'
} as const;

// ===========================================
// HTTP Status Codes
// ===========================================
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
} as const;

// ===========================================
// Design Tokens
// ===========================================
export const DESIGN_TOKENS = {
  colors: {
    appBackground: '#f6f8fc',
    sidebarBackground: '#f4f6fb',
    cardBackground: '#ffffff',
    primaryBlue: '#2f67f6',
    primaryBlueHover: '#2457da',
    softBlueBorder: '#dbe6ff',
    mutedText: '#667085',
    bodyText: '#344054',
    headingText: '#101828',
    cardBorder: '#e4e7ec',
    selectedTabBorder: '#2f67f6',
    selectedTabBackground: '#f7faff',
    successGreen: '#16a34a',
    warningOrange: '#f59e0b',
    dangerRed: '#ef4444'
  },
  typography: {
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    pageTitle: '44px',
    sectionTitle: '28px',
    cardTitle: '20px',
    label: '14px',
    helperText: '12px',
    body: '16px'
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    '2xl': '48px'
  },
  borderRadius: {
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px'
  },
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
  }
};

// ===========================================
// Sidebar Configuration
// ===========================================
export const SIDEBAR_NAV_ITEMS = [
  {
    group: 'Platform',
    items: [
      { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
      { id: 'agents', label: 'Agent Setup', path: '/agents', icon: 'agents' },
      { id: 'call-history', label: 'Call History', path: '/calls', icon: 'call-history' },
      { id: 'numbers', label: 'My Numbers', path: '/numbers', icon: 'numbers' },
      { id: 'batches', label: 'Batches', path: '/batches', icon: 'batches' },
      { id: 'campaigns', label: 'Campaigns', path: '/campaigns', icon: 'campaigns' }
    ]
  },
  {
    group: 'Team',
    items: [
      { id: 'providers', label: 'Providers', path: '/settings/providers', icon: 'providers' },
      { id: 'ai-services', label: 'AI Services', path: '/settings/ai-services', icon: 'ai-services' },
      { id: 'storage', label: 'Storage', path: '/settings/storage', icon: 'storage' },
      { id: 'team', label: 'Team', path: '/settings/team', icon: 'team' }
    ]
  }
] as const;

// ===========================================
// Agent Builder Tabs
// ===========================================
export const AGENT_BUILDER_TABS = [
  { id: 'agent', label: 'Agent', path: 'agent', icon: 'agent' },
  { id: 'llm', label: 'LLM', path: 'llm', icon: 'llm' },
  { id: 'audio', label: 'Audio', path: 'audio', icon: 'audio' },
  { id: 'engine', label: 'Engine', path: 'engine', icon: 'engine' },
  { id: 'call', label: 'Call', path: 'call', icon: 'call' },
  { id: 'tools', label: 'Tools', path: 'tools', icon: 'tools' },
  { id: 'analytics', label: 'Analytics', path: 'analytics', icon: 'analytics' },
  { id: 'inbound', label: 'Inbound', path: 'inbound', icon: 'inbound' }
] as const;

// ===========================================
// Tool Types
// ===========================================
export const TOOL_TYPES = [
  {
    id: 'calendar_availability',
    name: 'Calendar Availability',
    description: 'Check agent calendar for available time slots',
    type: 'calendar_availability' as const
  },
  {
    id: 'book_appointment',
    name: 'Book Appointment',
    description: 'Schedule an appointment with the candidate',
    type: 'book_appointment' as const
  },
  {
    id: 'transfer_call',
    name: 'Transfer Call',
    description: 'Transfer the call to another agent or number',
    type: 'transfer_call' as const
  },
  {
    id: 'custom_function',
    name: 'Custom Function',
    description: 'Define a custom function for the agent to use',
    type: 'custom_function' as const
  }
] as const;

// ===========================================
// Retry Strategy
// ===========================================
export const RETRY_STRATEGY = {
  'no-answer': {
    delayMinutes: 5,
    maxRetries: 3
  },
  'busy': {
    delayMinutes: 2,
    maxRetries: 3
  },
  'transient-error': {
    delayMinutes: 1,
    maxRetries: 5,
    backoff: true
  },
  'provider-error': {
    delayMinutes: 5,
    maxRetries: 3,
    backoff: true
  }
} as const;

// ===========================================
// Call Window Days
// ===========================================
export const CALL_WINDOW_DAYS = [
  { value: 'monday', label: 'Monday' },
  { value: 'tuesday', label: 'Tuesday' },
  { value: 'wednesday', label: 'Wednesday' },
  { value: 'thursday', label: 'Thursday' },
  { value: 'friday', label: 'Friday' },
  { value: 'saturday', label: 'Saturday' },
  { value: 'sunday', label: 'Sunday' }
] as const;

export const DEFAULT_CALL_WINDOW_DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
