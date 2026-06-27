# Voice AI Screening Platform

A self-hosted voice AI screening platform built for India outbound calling. This platform enables teams to create and manage AI agents, run bulk outbound calling campaigns, and review call recordings, transcripts, and analytics.

## Features

- **Admin Dashboard**: Manage agents, campaigns, batches, and settings
- **Agent Builder**: Create and configure AI agents with 8 different configuration tabs
- **Campaign Management**: Run reusable recurring outreach containers
- **Batch Processing**: Execute one-off bulk call jobs from CSV
- **Call History**: Review all calls with recordings, transcripts, and extracted data
- **Phone Number Management**: Manage purchased or imported phone numbers
- **Multi-Provider Support**: Plivo and Exotel telephony providers
- **AI Services Integration**: OpenAI, Deepgram, and ElevenLabs
- **Real-Time Audio Bridge**: WebSocket-based media streaming
- **Post-Call Processing**: Automatic transcription, summarization, and data extraction

## Architecture

The platform follows a monorepo structure with:

```
voice-screening-platform/
├── apps/
│   ├── web/          # React + Vite + TypeScript + Tailwind frontend
│   └── server/       # Node.js + Express + Bull backend
├── packages/
│   ├── shared/      # Shared types and constants
│   └── config/      # Configuration management
└── docker-compose.yml
```

### Technology Stack

**Frontend:**
- React 18 + TypeScript
- Vite for bundling
- Tailwind CSS for styling
- React Router for navigation
- Zustand for state management
- Recharts for charts
- Framer Motion for animations

**Backend:**
- Node.js + Express
- MongoDB for data storage
- Redis + Bull for job queues
- WebSocket for real-time audio streaming
- Prisma for database ORM

**AI Services:**
- OpenAI (GPT-4o-mini) for LLM
- Deepgram (Nova-3) for STT
- ElevenLabs for TTS

**Telephony:**
- Plivo
- Exotel

**Storage:**
- AWS S3 (production)
- MinIO (development)

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- Docker and Docker Compose
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd voice-screening-platform
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start Docker services:
```bash
npm run docker:up
```

5. Generate Prisma client:
```bash
npm run prisma:generate
```

6. Start the development servers:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

### Environment Variables

See `.env.example` for all required environment variables.

Key variables include:
- `DATABASE_URL`: MongoDB connection string
- `REDIS_URL`: Redis connection string
- `JWT_SECRET`: JWT signing secret (at least 32 characters)
- `ENCRYPTION_KEY`: Encryption key (exactly 32 characters)
- Telephony provider credentials (Plivo, Exotel)
- AI service API keys (OpenAI, Deepgram, ElevenLabs)
- Storage configuration (AWS S3 or MinIO)

## Project Structure

### Frontend Routes

- `/login` - User login
- `/register` - User registration
- `/dashboard` - Overview dashboard
- `/agents` - Agent list
- `/agents/new` - Create new agent
- `/agents/:agentId/*` - Agent builder (with tabs)
- `/campaigns` - Campaign list
- `/campaigns/new` - Create new campaign
- `/campaigns/:campaignId/*` - Campaign details
- `/batches` - Batch list
- `/batches/new` - Create new batch
- `/batches/:batchId/*` - Batch details
- `/calls` - Call history
- `/calls/:callId` - Call details
- `/numbers` - Phone number management
- `/settings/*` - Settings pages

### Backend API Routes

- `/api/auth/*` - Authentication
- `/api/dashboard/*` - Dashboard data
- `/api/agents/*` - Agent management
- `/api/campaigns/*` - Campaign management
- `/api/batches/*` - Batch management
- `/api/calls/*` - Call management
- `/api/numbers/*` - Phone number management
- `/api/settings/*` - Settings management
- `/api/webhooks/*` - Webhook endpoints
- `/ws/media/:callId` - WebSocket media bridge

## Deployment

The platform is designed for deployment on:
- Railway
- Render
- Any platform supporting Node.js, MongoDB, Redis, and WebSockets

### Docker Deployment

1. Build the Docker images:
```bash
docker-compose build
```

2. Start the services:
```bash
docker-compose up -d
```

### Manual Deployment

1. Build the frontend:
```bash
cd apps/web
npm run build
```

2. Start the backend:
```bash
cd apps/server
npm run start
```

## Configuration

### Telephony Providers

Both Plivo and Exotel are supported. Configure credentials in the Settings page.

### AI Services

Configure API keys for OpenAI, Deepgram, and ElevenLabs in the Settings page.

### Storage

Configure AWS S3 or MinIO for recording storage in the Settings page.

## Agent Builder

The agent builder is the flagship feature with 8 configuration tabs:

1. **Agent**: Basic agent information and welcome message
2. **LLM**: Language model configuration
3. **Audio**: Speech-to-text and text-to-speech settings
4. **Engine**: Transcription and response latency settings
5. **Call**: Telephony and call management settings
6. **Tools**: Define structured tools for the LLM
7. **Analytics**: Post-call automations and extraction
8. **Inbound**: Inbound call configuration

## Call Flow

1. Scheduler creates a Call record with a new UUID
2. Telephony provider dials the student
3. On answer, provider opens WebSocket to `/ws/media/:callId`
4. Media bridge receives audio frames
5. Audio is normalized and sent to Deepgram for transcription
6. Deepgram returns transcript segments
7. Conversation manager appends user utterance to call session
8. OpenAI generates bot response based on agent instructions
9. ElevenLabs synthesizes response audio
10. Audio is streamed back to the caller
11. Call continues until completion or timeout
12. Post-call: recording fetched, transcript generated, summary created, data extracted

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is proprietary software owned by NxtWave.

## Support

For support, please contact the development team.
