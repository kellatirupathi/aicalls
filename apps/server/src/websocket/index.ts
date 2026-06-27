// ===========================================
// WebSocket Server for Media Bridge
// ===========================================

import { Server as HTTPServer } from 'http';
import WebSocket, { Server as WebSocketServer } from 'ws';
import { v4 as uuidv4 } from 'uuid';
import { getConfig } from '@voice-screening/config';
import logger from '../utils/logger';
import { Call, CallStatus, CallTurnSpeaker } from '@voice-screening/shared';
import CallModel from '../db/models/Call';
import CallTurnModel from '../db/models/CallTurn';

const config = getConfig();

// ===========================================
// WebSocket Server Configuration
// ===========================================

interface WebSocketClient {
  id: string;
  callId: string;
  socket: WebSocket;
  connectedAt: Date;
  lastActivityAt: Date;
  isAlive: boolean;
}

// Store active WebSocket connections
const activeConnections = new Map<string, WebSocketClient>();

// Store active call sessions
const activeCallSessions = new Map<string, {
  callId: string;
  agentId: string;
  organizationId: string;
  provider: 'plivo' | 'exotel';
  deepgramSocket: WebSocket | null;
  llmTurnHistory: Array<{ role: string; content: string }>;
  pendingTTSQueue: Array<{ text: string; callTurnId: string }>;
  voiceActivityTimers: {
    userLastSpokeAt: Date | null;
    assistantLastSpokeAt: Date | null;
  };
  silenceTimer: NodeJS.Timeout | null;
  partialTranscriptBuffer: string;
  callStatus: CallStatus;
  startedAt: Date;
  answeredAt: Date | null;
  endedAt: Date | null;
}>();

// ===========================================
// Start WebSocket Server
// ===========================================

export function startWebSocketServer(httpServer: HTTPServer): WebSocketServer {
  const wss = new WebSocketServer({
    server: httpServer,
    path: '/ws/media',
    // Allow CORS for WebSocket connections
    handleProtocols: (protocols, request) => {
      // Accept all protocols for now
      return protocols[0] || 'media';
    },
  });

  logger.info('WebSocket server initialized on /ws/media');

  // ===========================================
  // WebSocket Connection Handler
  // ===========================================

  wss.on('connection', (socket: WebSocket, req: any) => {
    const ip = req.socket.remoteAddress;
    const callId = req.url?.split('/').pop();
    
    if (!callId || !isValidUUID(callId)) {
      logger.warn('Invalid callId in WebSocket connection:', { callId, ip });
      socket.close(1008, 'Invalid callId');
      return;
    }

    const clientId = uuidv4();
    const client: WebSocketClient = {
      id: clientId,
      callId,
      socket,
      connectedAt: new Date(),
      lastActivityAt: new Date(),
      isAlive: true,
    };

    // Store connection
    activeConnections.set(clientId, client);
    logger.info('WebSocket connection established:', { clientId, callId, ip });

    // Initialize call session if it doesn't exist
    if (!activeCallSessions.has(callId)) {
      initializeCallSession(callId);
    }

    // ===========================================
    // Message Handler
    // ===========================================

    socket.on('message', async (data: WebSocket.RawData) => {
      try {
        client.lastActivityAt = new Date();
        
        // Parse message
        let message: {
          type: string;
          callId: string;
          timestamp?: number;
          data?: any;
        };

        try {
          message = JSON.parse(data.toString());
        } catch (parseError) {
          logger.error('Failed to parse WebSocket message:', parseError);
          socket.send(JSON.stringify({
            type: 'error',
            callId,
            timestamp: Date.now(),
            data: { error: 'Invalid message format' },
          }));
          return;
        }

        logger.debug('WebSocket message received:', { type: message.type, callId });

        // Handle different message types
        switch (message.type) {
          case 'audio_frame':
            handleAudioFrame(socket, callId, message.data);
            break;
          
          case 'transcript_segment':
            handleTranscriptSegment(callId, message.data);
            break;
          
          case 'transcript_final':
            handleTranscriptFinal(callId, message.data);
            break;
          
          case 'call_status':
            handleCallStatus(callId, message.data);
            break;
          
          case 'call_error':
            handleCallError(callId, message.data);
            break;
          
          case 'provider_event':
            handleProviderEvent(callId, message.data);
            break;
          
          default:
            logger.warn('Unknown WebSocket message type:', { type: message.type, callId });
            socket.send(JSON.stringify({
              type: 'error',
              callId,
              timestamp: Date.now(),
              data: { error: `Unknown message type: ${message.type}` },
            }));
        }
      } catch (error) {
        logger.error('Error handling WebSocket message:', error);
        socket.send(JSON.stringify({
          type: 'error',
          callId,
          timestamp: Date.now(),
          data: { error: 'Internal server error' },
        }));
      }
    });

    // ===========================================
    // Close Handler
    // ===========================================

    socket.on('close', (code: number, reason: Buffer) => {
      logger.info('WebSocket connection closed:', { clientId, callId, code, reason: reason.toString() });
      
      // Remove connection
      activeConnections.delete(clientId);
      
      // Check if this was the last connection for the call
      const callConnections = Array.from(activeConnections.values())
        .filter(c => c.callId === callId);
      
      if (callConnections.length === 0) {
        // Clean up call session
        cleanupCallSession(callId);
      }
    });

    // ===========================================
    // Error Handler
    // ===========================================

    socket.on('error', (error: Error) => {
      logger.error('WebSocket error:', { clientId, callId, error: error.message });
      activeConnections.delete(clientId);
    });

    // ===========================================
    // Ping/Pong for Connection Health
    // ===========================================

    socket.on('ping', () => {
      client.isAlive = true;
      client.lastActivityAt = new Date();
    });

    // Send initial ping
    socket.ping();
  });

  // ===========================================
  // Connection Health Check
  // ===========================================

  // Check connection health every 30 seconds
  setInterval(() => {
    activeConnections.forEach((client, clientId) => {
      if (!client.isAlive) {
        logger.warn('Terminating stale WebSocket connection:', { clientId, callId: client.callId });
        client.socket.terminate();
        activeConnections.delete(clientId);
        return;
      }

      client.isAlive = false;
      client.socket.ping();
    });
  }, 30000);

  // ===========================================
  // Cleanup on Server Shutdown
  // ===========================================

  httpServer.on('close', () => {
    logger.info('Closing WebSocket server...');
    
    // Close all active connections
    activeConnections.forEach((client) => {
      client.socket.close(1001, 'Server shutting down');
    });
    
    activeConnections.clear();
    activeCallSessions.clear();
    
    logger.info('WebSocket server closed');
  });

  return wss;
}

// ===========================================
// Call Session Management
// ===========================================

function isValidUUID(str: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
}

async function initializeCallSession(callId: string) {
  try {
    // Find the call in database
    const call = await CallModel.findById(callId);
    
    if (!call) {
      logger.error('Call not found for session initialization:', { callId });
      return;
    }

    // Create session
    const session = {
      callId: call._id,
      agentId: call.agentId,
      organizationId: call.organizationId,
      provider: call.telephonyProvider,
      deepgramSocket: null,
      llmTurnHistory: [],
      pendingTTSQueue: [],
      voiceActivityTimers: {
        userLastSpokeAt: null,
        assistantLastSpokeAt: null,
      },
      silenceTimer: null,
      partialTranscriptBuffer: '',
      callStatus: call.status as CallStatus,
      startedAt: call.startedAt || new Date(),
      answeredAt: call.answeredAt || null,
      endedAt: call.endedAt || null,
    };

    activeCallSessions.set(callId, session);
    logger.info('Call session initialized:', { callId, agentId: call.agentId });

    // Update call status to streaming if it was answered
    if (call.status === 'answered' && call.answeredAt) {
      await CallModel.findByIdAndUpdate(callId, {
        status: 'streaming',
        updatedAt: new Date(),
      });
    }
  } catch (error) {
    logger.error('Failed to initialize call session:', error);
  }
}

async function cleanupCallSession(callId: string) {
  const session = activeCallSessions.get(callId);
  
  if (!session) {
    return;
  }

  logger.info('Cleaning up call session:', { callId });

  // Close Deepgram socket if open
  if (session.deepgramSocket) {
    try {
      session.deepgramSocket.close();
    } catch (error) {
      logger.error('Error closing Deepgram socket:', error);
    }
  }

  // Clear silence timer
  if (session.silenceTimer) {
    clearTimeout(session.silenceTimer);
  }

  // Remove session
  activeCallSessions.delete(callId);

  // Update call status if needed
  try {
    const call = await CallModel.findById(callId);
    if (call && call.status !== 'completed' && call.status !== 'failed') {
      await CallModel.findByIdAndUpdate(callId, {
        status: 'failed',
        subStatus: 'connection_lost',
        endedAt: new Date(),
        updatedAt: new Date(),
      });
    }
  } catch (error) {
    logger.error('Error updating call status on cleanup:', error);
  }
}

// ===========================================
// Message Handlers
// ===========================================

function handleAudioFrame(socket: WebSocket, callId: string, data: any) {
  const session = activeCallSessions.get(callId);
  
  if (!session) {
    logger.warn('Audio frame received for non-existent session:', { callId });
    return;
  }

  logger.debug('Audio frame received:', { callId, sampleRate: data.sampleRate, channels: data.channels });

  // Forward audio to Deepgram for transcription
  // This would be implemented with actual Deepgram WebSocket connection
  // For now, we'll just acknowledge receipt
  
  socket.send(JSON.stringify({
    type: 'audio_ack',
    callId,
    timestamp: Date.now(),
    data: { received: true },
  }));
}

async function handleTranscriptSegment(callId: string, data: any) {
  const session = activeCallSessions.get(callId);
  
  if (!session) {
    logger.warn('Transcript segment received for non-existent session:', { callId });
    return;
  }

  const { text, isFinal, speaker, startTime, endTime } = data;
  
  logger.debug('Transcript segment:', { callId, text, isFinal, speaker });

  // Buffer partial transcript
  if (!isFinal) {
    session.partialTranscriptBuffer += text + ' ';
    return;
  }

  // Handle final transcript
  if (isFinal) {
    // Combine with buffer and reset
    const fullText = (session.partialTranscriptBuffer + text).trim();
    session.partialTranscriptBuffer = '';

    // Save to database as a call turn
    try {
      const callTurn = new CallTurnModel({
        callId,
        speaker: mapSpeaker(speaker),
        sequence: await getNextTurnSequence(callId),
        text: fullText,
        startOffsetMs: startTime || 0,
        endOffsetMs: endTime || 0,
      });

      await callTurn.save();

      // Add to LLM turn history
      const role = mapSpeakerToRole(speaker);
      session.llmTurnHistory.push({
        role,
        content: fullText,
      });

      logger.info('Transcript saved:', { callId, speaker, text: fullText.substring(0, 50) });

      // Here we would trigger LLM response generation
      // This is a placeholder for the actual implementation
      if (role === 'user') {
        // Generate LLM response
        await generateLLMResponse(callId, session, fullText);
      }
    } catch (error) {
      logger.error('Failed to save transcript:', error);
    }
  }
}

async function handleTranscriptFinal(callId: string, data: any) {
  // Final transcript handling (similar to segment but for complete utterances)
  await handleTranscriptSegment(callId, { ...data, isFinal: true });
}

async function handleCallStatus(callId: string, data: any) {
  const session = activeCallSessions.get(callId);
  
  if (!session) {
    logger.warn('Call status received for non-existent session:', { callId });
    return;
  }

  const { status, subStatus } = data;
  
  logger.info('Call status update:', { callId, status, subStatus });

  // Update session status
  session.callStatus = status as CallStatus;

  // Update database
  try {
    const updateData: any = {
      status,
      updatedAt: new Date(),
    };

    if (subStatus) {
      updateData.subStatus = subStatus;
    }

    if (status === 'answered') {
      updateData.answeredAt = new Date();
    }

    if (status === 'completed' || status === 'failed' || status === 'timed_out') {
      updateData.endedAt = new Date();
    }

    await CallModel.findByIdAndUpdate(callId, updateData);

    // If call ended, cleanup session
    if (status === 'completed' || status === 'failed' || status === 'timed_out') {
      cleanupCallSession(callId);
    }
  } catch (error) {
    logger.error('Failed to update call status:', error);
  }
}

function handleCallError(callId: string, data: any) {
  const session = activeCallSessions.get(callId);
  
  if (!session) {
    logger.warn('Call error received for non-existent session:', { callId });
    return;
  }

  const { error, code } = data;
  
  logger.error('Call error:', { callId, error, code });

  // Update call status
  CallModel.findByIdAndUpdate(callId, {
    status: 'failed',
    subStatus: 'error',
    errorCode: code,
    errorMessage: error,
    endedAt: new Date(),
    updatedAt: new Date(),
  }).catch((err) => {
    logger.error('Failed to update call error status:', err);
  });

  cleanupCallSession(callId);
}

function handleProviderEvent(callId: string, data: any) {
  const session = activeCallSessions.get(callId);
  
  if (!session) {
    logger.warn('Provider event received for non-existent session:', { callId });
    return;
  }

  const { event, payload } = data;
  
  logger.info('Provider event:', { callId, event, provider: session.provider });

  // Handle provider-specific events
  switch (session.provider) {
    case 'plivo':
      handlePlivoEvent(callId, event, payload);
      break;
    case 'exotel':
      handleExotelEvent(callId, event, payload);
      break;
    default:
      logger.warn('Unknown provider for event:', { provider: session.provider, event });
  }
}

function handlePlivoEvent(callId: string, event: string, payload: any) {
  // Handle Plivo-specific events
  switch (event) {
    case 'call_answered':
      logger.info('Plivo call answered:', { callId });
      break;
    case 'call_ended':
      logger.info('Plivo call ended:', { callId, reason: payload.reason });
      break;
    case 'recording_available':
      logger.info('Plivo recording available:', { callId, url: payload.url });
      break;
    default:
      logger.debug('Plivo event:', { callId, event });
  }
}

function handleExotelEvent(callId: string, event: string, payload: any) {
  // Handle Exotel-specific events
  switch (event) {
    case 'CallInitiated':
      logger.info('Exotel call initiated:', { callId });
      break;
    case 'CallConnected':
      logger.info('Exotel call connected:', { callId });
      break;
    case 'CallEnded':
      logger.info('Exotel call ended:', { callId, reason: payload.reason });
      break;
    case 'RecordingAvailable':
      logger.info('Exotel recording available:', { callId, url: payload.url });
      break;
    default:
      logger.debug('Exotel event:', { callId, event });
  }
}

// ===========================================
// Helper Functions
// ===========================================

function mapSpeaker(speaker: string): CallTurnSpeaker {
  switch (speaker.toLowerCase()) {
    case 'user':
    case 'human':
    case 'caller':
      return 'user';
    case 'assistant':
    case 'bot':
    case 'ai':
      return 'assistant';
    case 'system':
      return 'system';
    default:
      return 'user';
  }
}

function mapSpeakerToRole(speaker: string): string {
  switch (speaker.toLowerCase()) {
    case 'user':
    case 'human':
    case 'caller':
      return 'user';
    case 'assistant':
    case 'bot':
    case 'ai':
      return 'assistant';
    case 'system':
      return 'system';
    default:
      return 'user';
  }
}

async function getNextTurnSequence(callId: string): Promise<number> {
  const lastTurn = await CallTurnModel.findOne({ callId })
    .sort({ sequence: -1 })
    .select('sequence');
  
  return (lastTurn?.sequence || 0) + 1;
}

async function generateLLMResponse(callId: string, session: any, userText: string) {
  // This is a placeholder for the actual LLM integration
  // In a real implementation, this would:
  // 1. Get the agent configuration
  // 2. Call the LLM API with the conversation history
  // 3. Generate a response
  // 4. Convert response to speech using TTS
  // 5. Stream back to the caller

  logger.info('Generating LLM response:', { callId, userText: userText.substring(0, 50) });

  // For now, we'll just simulate a response
  const mockResponse = "I understand. Let me help you with that.";

  // Save assistant turn
  try {
    const callTurn = new CallTurnModel({
      callId,
      speaker: 'assistant',
      sequence: await getNextTurnSequence(callId),
      text: mockResponse,
      startOffsetMs: 0,
      endOffsetMs: 0,
    });

    await callTurn.save();

    // Add to turn history
    session.llmTurnHistory.push({
      role: 'assistant',
      content: mockResponse,
    });

    // Here we would trigger TTS and streaming
    // This is a placeholder
    logger.info('LLM response generated:', { callId, response: mockResponse.substring(0, 50) });
  } catch (error) {
    logger.error('Failed to save assistant turn:', error);
  }
}

// ===========================================
// Utility Functions
// ===========================================

export function getActiveConnections() {
  return Array.from(activeConnections.values());
}

export function getActiveCallSessions() {
  return Array.from(activeCallSessions.values());
}

export function getCallSession(callId: string) {
  return activeCallSessions.get(callId);
}

// ===========================================
// Export
// ===========================================

export default {
  startWebSocketServer,
  getActiveConnections,
  getActiveCallSessions,
  getCallSession,
};
