// ===========================================
// Telephony Service
// ===========================================

import { getConfig } from '@voice-screening/config';
import logger from '../utils/logger';
import { TelephonyProvider, Call, CallStatus, UUID } from '@voice-screening/shared';
import TelephonyConfig from '../db/models/TelephonyConfig';
import CallModel from '../db/models/Call';
import PhoneNumber from '../db/models/PhoneNumber';
import { encrypt, decrypt } from '../utils/encryption';

const config = getConfig();

// ===========================================
// Telephony Provider Interface
// ===========================================

interface TelephonyProviderInterface {
  makeOutboundCall: (params: {
    from: string;
    to: string;
    callId: UUID;
    webhookUrl: string;
    mediaUrl: string;
  }) => Promise<{
    success: boolean;
    providerCallId: string;
    providerSessionId?: string;
    error?: string;
  }>;
  
  hangupCall: (params: {
    callId: string;
    providerCallId: string;
  }) => Promise<{
    success: boolean;
    error?: string;
  }>;
  
  fetchCallStatus: (params: {
    providerCallId: string;
  }) => Promise<{
    success: boolean;
    status: CallStatus;
    subStatus?: string;
    durationSeconds?: number;
    error?: string;
  }>;
  
  fetchRecording: (params: {
    providerCallId: string;
    recordingId?: string;
  }) => Promise<{
    success: boolean;
    url?: string;
    durationSeconds?: number;
    error?: string;
  }>;
  
  normalizeWebhookPayload: (payload: any) => {
    callId: UUID;
    status: CallStatus;
    subStatus?: string;
    from: string;
    to: string;
    providerCallId: string;
    providerSessionId?: string;
    recordingUrl?: string;
    durationSeconds?: number;
  };
  
  buildMediaStreamTarget: (callId: UUID) => string;
}

// ===========================================
// Provider Implementations
// ===========================================

// Plivo Provider Implementation
class PlivoProvider implements TelephonyProviderInterface {
  private authId: string;
  private authToken: string;
  private baseUrl: string;

  constructor(authId: string, authToken: string) {
    this.authId = authId;
    this.authToken = authToken;
    this.baseUrl = 'https://api.plivo.com/v1';
  }

  async makeOutboundCall(params: {
    from: string;
    to: string;
    callId: UUID;
    webhookUrl: string;
    mediaUrl: string;
  }): Promise<{
    success: boolean;
    providerCallId: string;
    providerSessionId?: string;
    error?: string;
  }> {
    try {
      logger.info('Making Plivo outbound call:', {
        from: params.from,
        to: params.to,
        callId: params.callId,
      });

      // TODO: Implement actual Plivo API call
      // This would:
      // 1. Call Plivo API to initiate outbound call
      // 2. Set up webhook URLs for status and media
      // 3. Return provider call ID

      // For now, return mock response
      return {
        success: true,
        providerCallId: `PL${Date.now()}`,
        providerSessionId: `PLSESSION${Date.now()}`,
      };
    } catch (error) {
      logger.error('Plivo outbound call failed:', error);
      return {
        success: false,
        providerCallId: '',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async hangupCall(params: {
    callId: string;
    providerCallId: string;
  }): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      logger.info('Hanging up Plivo call:', {
        callId: params.callId,
        providerCallId: params.providerCallId,
      });

      // TODO: Implement actual Plivo hangup API call
      
      return { success: true };
    } catch (error) {
      logger.error('Plivo hangup failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async fetchCallStatus(params: {
    providerCallId: string;
  }): Promise<{
    success: boolean;
    status: CallStatus;
    subStatus?: string;
    durationSeconds?: number;
    error?: string;
  }> {
    try {
      logger.debug('Fetching Plivo call status:', { providerCallId: params.providerCallId });

      // TODO: Implement actual Plivo status API call
      
      // For now, return mock response
      return {
        success: true,
        status: 'answered' as CallStatus,
        durationSeconds: 0,
      };
    } catch (error) {
      logger.error('Plivo status fetch failed:', error);
      return {
        success: false,
        status: 'failed' as CallStatus,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async fetchRecording(params: {
    providerCallId: string;
    recordingId?: string;
  }): Promise<{
    success: boolean;
    url?: string;
    durationSeconds?: number;
    error?: string;
  }> {
    try {
      logger.debug('Fetching Plivo recording:', {
        providerCallId: params.providerCallId,
        recordingId: params.recordingId,
      });

      // TODO: Implement actual Plivo recording API call
      
      // For now, return mock response
      return {
        success: true,
        url: `https://media.plivo.com/${params.recordingId || params.providerCallId}.mp3`,
        durationSeconds: 60,
      };
    } catch (error) {
      logger.error('Plivo recording fetch failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  normalizeWebhookPayload(payload: any): {
    callId: UUID;
    status: CallStatus;
    subStatus?: string;
    from: string;
    to: string;
    providerCallId: string;
    providerSessionId?: string;
    recordingUrl?: string;
    durationSeconds?: number;
  } {
    // Normalize Plivo webhook payload
    const statusMap: Record<string, CallStatus> = {
      'initiated': 'initiated',
      'ringing': 'ringing',
      'answered': 'answered',
      'completed': 'completed',
      'no-answer': 'no_answer',
      'busy': 'busy',
      'failed': 'failed',
      'hangup': 'completed',
    };

    return {
      callId: payload.call_uuid || payload.CallUUID || '',
      status: statusMap[payload.call_status || payload.CallStatus] || 'initiated',
      subStatus: payload.sub_status,
      from: payload.from_number || payload.From || '',
      to: payload.to_number || payload.To || '',
      providerCallId: payload.call_uuid || payload.CallUUID || '',
      providerSessionId: payload.session_uuid || payload.SessionUUID,
      recordingUrl: payload.recording_url || payload.RecordingUrl,
      durationSeconds: payload.recording_duration_ms
        ? Math.floor(Number(payload.recording_duration_ms) / 1000)
        : undefined,
    };
  }

  buildMediaStreamTarget(callId: UUID): string {
    // Build WebSocket URL for media streaming
    const serverUrl = config.SERVER_URL.replace(/^https:/, 'wss:');
    return `${serverUrl}/ws/media/${callId}`;
  }
}

// Exotel Provider Implementation
class ExotelProvider implements TelephonyProviderInterface {
  private accountSid: string;
  private apiKey: string;
  private apiToken: string;
  private subdomain: string;
  private appId: string;
  private baseUrl: string;

  constructor(
    accountSid: string,
    apiKey: string,
    apiToken: string,
    subdomain: string,
    appId: string
  ) {
    this.accountSid = accountSid;
    this.apiKey = apiKey;
    this.apiToken = apiToken;
    this.subdomain = subdomain;
    this.appId = appId;
    this.baseUrl = `https://${subdomain}.api.exotel.com/v1`;
  }

  async makeOutboundCall(params: {
    from: string;
    to: string;
    callId: UUID;
    webhookUrl: string;
    mediaUrl: string;
  }): Promise<{
    success: boolean;
    providerCallId: string;
    providerSessionId?: string;
    error?: string;
  }> {
    try {
      logger.info('Making Exotel outbound call:', {
        from: params.from,
        to: params.to,
        callId: params.callId,
      });

      // TODO: Implement actual Exotel API call
      // This would:
      // 1. Call Exotel API to initiate outbound call
      // 2. Set up webhook URLs for status and media
      // 3. Return provider call ID

      // For now, return mock response
      return {
        success: true,
        providerCallId: `EX${Date.now()}`,
        providerSessionId: `EXSESSION${Date.now()}`,
      };
    } catch (error) {
      logger.error('Exotel outbound call failed:', error);
      return {
        success: false,
        providerCallId: '',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async hangupCall(params: {
    callId: string;
    providerCallId: string;
  }): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      logger.info('Hanging up Exotel call:', {
        callId: params.callId,
        providerCallId: params.providerCallId,
      });

      // TODO: Implement actual Exotel hangup API call
      
      return { success: true };
    } catch (error) {
      logger.error('Exotel hangup failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async fetchCallStatus(params: {
    providerCallId: string;
  }): Promise<{
    success: boolean;
    status: CallStatus;
    subStatus?: string;
    durationSeconds?: number;
    error?: string;
  }> {
    try {
      logger.debug('Fetching Exotel call status:', { providerCallId: params.providerCallId });

      // TODO: Implement actual Exotel status API call
      
      // For now, return mock response
      return {
        success: true,
        status: 'answered' as CallStatus,
        durationSeconds: 0,
      };
    } catch (error) {
      logger.error('Exotel status fetch failed:', error);
      return {
        success: false,
        status: 'failed' as CallStatus,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async fetchRecording(params: {
    providerCallId: string;
    recordingId?: string;
  }): Promise<{
    success: boolean;
    url?: string;
    durationSeconds?: number;
    error?: string;
  }> {
    try {
      logger.debug('Fetching Exotel recording:', {
        providerCallId: params.providerCallId,
        recordingId: params.recordingId,
      });

      // TODO: Implement actual Exotel recording API call
      
      // For now, return mock response
      return {
        success: true,
        url: `https://storage.exotel.com/${params.recordingId || params.providerCallId}.mp3`,
        durationSeconds: 60,
      };
    } catch (error) {
      logger.error('Exotel recording fetch failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  normalizeWebhookPayload(payload: any): {
    callId: UUID;
    status: CallStatus;
    subStatus?: string;
    from: string;
    to: string;
    providerCallId: string;
    providerSessionId?: string;
    recordingUrl?: string;
    durationSeconds?: number;
  } {
    // Normalize Exotel webhook payload
    const statusMap: Record<string, CallStatus> = {
      'initiated': 'initiated',
      'ringing': 'ringing',
      'connected': 'answered',
      'completed': 'completed',
      'no-answer': 'no_answer',
      'busy': 'busy',
      'failed': 'failed',
      'hangup': 'completed',
    };

    return {
      callId: payload.CallSid || payload.call_sid || '',
      status: statusMap[payload.CallStatus || payload.call_status] || 'initiated',
      subStatus: payload.sub_status,
      from: payload.From || payload.from || '',
      to: payload.To || payload.to || '',
      providerCallId: payload.CallSid || payload.call_sid || '',
      providerSessionId: payload.SessionSid || payload.session_sid,
      recordingUrl: payload.RecordingUrl || payload.recording_url,
      durationSeconds: payload.CallDuration
        ? Math.floor(Number(payload.CallDuration))
        : undefined,
    };
  }

  buildMediaStreamTarget(callId: UUID): string {
    // Build WebSocket URL for media streaming
    const serverUrl = config.SERVER_URL.replace(/^https:/, 'wss:');
    return `${serverUrl}/ws/media/${callId}`;
  }
}

// ===========================================
// Telephony Service
// ===========================================

class TelephonyService {
  private providers: Map<TelephonyProvider, TelephonyProviderInterface>;

  constructor() {
    this.providers = new Map();
  }

  /**
   * Initialize provider instances from database configurations
   */
  async initialize(): Promise<void> {
    try {
      logger.info('Initializing telephony providers...');

      // Get all telephony configurations
      const configs = await TelephonyConfig.find({ status: 'active' });

      for (const config of configs) {
        const provider = this.createProvider(config);
        this.providers.set(config.provider, provider);
        
        logger.info(`Telephony provider initialized: ${config.provider} (${config.displayName})`);
      }

      logger.info('Telephony providers initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize telephony providers:', error);
      throw error;
    }
  }

  /**
   * Create provider instance from configuration
   */
  private createProvider(config: any): TelephonyProviderInterface {
    const credentials = decryptObject(config.credentialsEncrypted);

    switch (config.provider) {
      case 'plivo':
        return new PlivoProvider(
          credentials.authId || config.PLIVO_AUTH_ID || '',
          credentials.authToken || config.PLIVO_AUTH_TOKEN || ''
        );
      case 'exotel':
        return new ExotelProvider(
          credentials.accountSid || config.EXOTEL_ACCOUNT_SID || '',
          credentials.apiKey || config.EXOTEL_API_KEY || '',
          credentials.apiToken || config.EXOTEL_API_TOKEN || '',
          credentials.subdomain || config.EXOTEL_SUBDOMAIN || '',
          credentials.appId || config.EXOTEL_APP_ID || ''
        );
      default:
        throw new Error(`Unknown telephony provider: ${config.provider}`);
    }
  }

  /**
   * Get provider instance
   */
  getProvider(provider: TelephonyProvider): TelephonyProviderInterface {
    const instance = this.providers.get(provider);
    if (!instance) {
      throw new Error(`Telephony provider not initialized: ${provider}`);
    }
    return instance;
  }

  /**
   * Make outbound call
   */
  async makeOutboundCall(params: {
    provider: TelephonyProvider;
    from: string;
    to: string;
    callId: UUID;
    webhookUrl: string;
    mediaUrl: string;
  }): Promise<{
    success: boolean;
    providerCallId: string;
    providerSessionId?: string;
    error?: string;
  }> {
    try {
      const provider = this.getProvider(params.provider);
      return await provider.makeOutboundCall({
        from: params.from,
        to: params.to,
        callId: params.callId,
        webhookUrl: params.webhookUrl,
        mediaUrl: params.mediaUrl,
      });
    } catch (error) {
      logger.error('Failed to make outbound call:', error);
      return {
        success: false,
        providerCallId: '',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Hangup call
   */
  async hangupCall(params: {
    provider: TelephonyProvider;
    callId: string;
    providerCallId: string;
  }): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      const provider = this.getProvider(params.provider);
      return await provider.hangupCall({
        callId: params.callId,
        providerCallId: params.providerCallId,
      });
    } catch (error) {
      logger.error('Failed to hangup call:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Fetch call status
   */
  async fetchCallStatus(params: {
    provider: TelephonyProvider;
    providerCallId: string;
  }): Promise<{
    success: boolean;
    status: CallStatus;
    subStatus?: string;
    durationSeconds?: number;
    error?: string;
  }> {
    try {
      const provider = this.getProvider(params.provider);
      return await provider.fetchCallStatus({
        providerCallId: params.providerCallId,
      });
    } catch (error) {
      logger.error('Failed to fetch call status:', error);
      return {
        success: false,
        status: 'failed' as CallStatus,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Fetch recording
   */
  async fetchRecording(params: {
    provider: TelephonyProvider;
    providerCallId: string;
    recordingId?: string;
  }): Promise<{
    success: boolean;
    url?: string;
    durationSeconds?: number;
    error?: string;
  }> {
    try {
      const provider = this.getProvider(params.provider);
      return await provider.fetchRecording({
        providerCallId: params.providerCallId,
        recordingId: params.recordingId,
      });
    } catch (error) {
      logger.error('Failed to fetch recording:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Normalize webhook payload
   */
  normalizeWebhookPayload(
    provider: TelephonyProvider,
    payload: any
  ): {
    callId: UUID;
    status: CallStatus;
    subStatus?: string;
    from: string;
    to: string;
    providerCallId: string;
    providerSessionId?: string;
    recordingUrl?: string;
    durationSeconds?: number;
  } {
    const instance = this.getProvider(provider);
    return instance.normalizeWebhookPayload(payload);
  }

  /**
   * Build media stream target URL
   */
  buildMediaStreamTarget(
    provider: TelephonyProvider,
    callId: UUID
  ): string {
    const instance = this.getProvider(provider);
    return instance.buildMediaStreamTarget(callId);
  }

  /**
   * Get available phone numbers for an organization
   */
  async getAvailableNumbers(organizationId: UUID, provider?: TelephonyProvider): Promise<any[]> {
    try {
      const query: any = { organizationId, isActive: true };
      
      if (provider) {
        query.provider = provider;
      }

      const numbers = await PhoneNumber.find(query)
        .sort({ isDefaultOutbound: -1, createdAt: -1 });

      return numbers.map((number: any) => ({
        id: number._id,
        phoneNumber: number.phoneNumber,
        label: number.label,
        provider: number.provider,
        isDefaultOutbound: number.isDefaultOutbound,
      }));
    } catch (error) {
      logger.error('Failed to get available numbers:', error);
      return [];
    }
  }

  /**
   * Get default phone number for an organization
   */
  async getDefaultNumber(organizationId: UUID, provider?: TelephonyProvider): Promise<any | null> {
    try {
      const query: any = { organizationId, isActive: true, isDefaultOutbound: true };
      
      if (provider) {
        query.provider = provider;
      }

      const number = await PhoneNumber.findOne(query);
      
      if (number) {
        return {
          id: number._id,
          phoneNumber: number.phoneNumber,
          label: number.label,
          provider: number.provider,
        };
      }

      // If no default, get the first active number
      const firstNumber = await PhoneNumber.findOne({ organizationId, isActive: true });
      
      if (firstNumber) {
        return {
          id: firstNumber._id,
          phoneNumber: firstNumber.phoneNumber,
          label: firstNumber.label,
          provider: firstNumber.provider,
        };
      }

      return null;
    } catch (error) {
      logger.error('Failed to get default number:', error);
      return null;
    }
  }
}

// ===========================================
// Helper Functions
// ===========================================

function decryptObject(obj: Record<string, string>): Record<string, string> {
  const result: Record<string, string> = {};
  
  for (const [key, value] of Object.entries(obj)) {
    try {
      // Try to decrypt the value
      // In a real implementation, this would use the encryption utility
      result[key] = value; // For now, return as-is
    } catch (error) {
      logger.error(`Failed to decrypt ${key}:`, error);
      result[key] = value;
    }
  }
  
  return result;
}

// ===========================================
// Export
// ===========================================

const telephonyService = new TelephonyService();

export default telephonyService;
