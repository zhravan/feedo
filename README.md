# Feedo

A production-grade, offline-first RSS reader with AI-powered summaries, privacy-respecting sync, and a clean dark UI.

## Features

- Offline-first architecture with IndexedDB and service workers
- AI-powered article summaries (local WebGPU or API-based)
- Auto-untruncation and full-text extraction
- OPML import/export
- Rules engine for automation
- Fast client-side search with MiniSearch
- Background sync with last-writer-wins conflict resolution
- Email magic link authentication
- Progressive Web App (PWA) with offline support
- Dark mode UI with Phosphor icons

## Tech Stack

### Frontend (apps/web)
- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Dexie (IndexedDB)
- MiniSearch (client-side search)
- Zustand (state management)
- React Query (server sync)
- NextAuth (authentication)
- Framer Motion (animations)
- Phosphor Icons

### Backend (apps/worker)
- FastAPI
- feedparser
- Readability-lxml
- Redis

### Infrastructure
- PostgreSQL (Supabase)
- Redis
- MeiliSearch (optional)

## Prerequisites

- Node.js >= 20.0.0
- pnpm >= 9.0.0
- Docker & Docker Compose
- Python 3.11+ (for worker)

## Getting Started

### 1. Clone and Install

```bash
git clone https://github.com/yourusername/feedo.git
cd feedo
pnpm install
```

### 2. Environment Setup

Create `.env` files:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/feedo"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
SMTP_HOST="smtp.example.com"
SMTP_PORT="587"
SMTP_USER="your-email@example.com"
SMTP_PASSWORD="your-password"
SMTP_FROM="Feedo <noreply@feedo.app>"
WORKER_API_URL="http://localhost:8000"
WORKER_API_KEY="dev-api-key"
REDIS_URL="redis://localhost:6379"
```

### 3. Start Infrastructure

```bash
cd infra
docker-compose up -d
```

Verify services are running:

```bash
docker-compose ps
```

### 4. Database Setup

```bash
cd ../packages/db
pnpm prisma migrate dev
pnpm db:seed
```

### 5. Start Development Servers

```bash
cd ../..
pnpm dev
```

This will start:
- Web app: http://localhost:3000
- Worker API: http://localhost:8000

## Project Structure

```
feedo/
├── apps/
│   ├── web/                 # Next.js PWA
│   │   ├── src/
│   │   │   ├── app/        # App router pages
│   │   │   ├── components/ # React components
│   │   │   ├── hooks/      # Custom hooks
│   │   │   └── lib/        # Utilities
│   │   └── public/         # Static assets
│   └── worker/             # FastAPI service
│       ├── main.py         # API routes
│       └── Dockerfile
├── packages/
│   ├── ui/                 # Shared UI components
│   │   └── src/
│   │       ├── components/
│   │       └── theme/
│   ├── core/               # Business logic
│   │   └── src/
│   │       ├── rules/      # Rules engine
│   │       ├── parsers/    # Content parsers
│   │       └── ai/         # AI prompts
│   └── db/                 # Prisma schema
│       ├── prisma/
│       └── src/
└── infra/
    └── docker-compose.yml  # Dev infrastructure
```

## Development

### Web App

```bash
pnpm -C apps/web dev
pnpm -C apps/web build
pnpm -C apps/web lint
pnpm -C apps/web typecheck
```

### Worker

```bash
cd apps/worker
pip install -r requirements.txt
python main.py
```

### Database

```bash
cd packages/db
pnpm prisma migrate dev        # Create migration
pnpm prisma db push            # Push without migration
pnpm prisma studio             # Open studio
pnpm db:seed                   # Seed database
```

## First Run

1. Open http://localhost:3000
2. Sign in with email magic link
3. Add feeds:
   - Use "Add Feed" button
   - Import OPML file
   - Choose from popular feeds
4. Configure settings:
   - AI provider (local/API)
   - Theme
   - Sync preferences

## Features Guide

### OPML Import/Export

Navigate to Add Feed > OPML tab:
- Import: Upload `.opml` file
- Export: Download all feeds as OPML

### AI Summaries

Two modes:
1. Local (WebGPU) - Private, offline, no API key needed
2. API - OpenAI/Anthropic with your API key

Configure in Settings > AI tab.

### Rules Engine

Create automation rules in Settings > Rules:

Example: Auto-star articles from specific authors
```json
{
  "criteriaJson": {
    "operator": "any",
    "conditions": [
      {"field": "author_contains", "value": "Jane Doe"}
    ]
  },
  "actionsJson": [
    {"action": "star"}
  ]
}
```

### Sync

Automatic sync every 5 minutes. Manual sync via refresh button in toolbar.

Conflict resolution: Last-writer-wins for read/star state.

### Offline Support

- Service worker caches app shell
- IndexedDB stores articles locally
- Background sync when back online
- Offline fallback page

## Deployment

### Web (Vercel)

```bash
cd apps/web
vercel
```

Required environment variables:
- DATABASE_URL
- NEXTAUTH_SECRET
- NEXTAUTH_URL
- SMTP_*
- WORKER_API_URL
- WORKER_API_KEY

### Worker (Fly.io)

```bash
cd apps/worker
fly launch
fly deploy
```

### Database (Supabase)

1. Create project at supabase.com
2. Get connection string
3. Update DATABASE_URL
4. Run migrations:

```bash
pnpm -C packages/db prisma migrate deploy
```

## Scripts

```bash
pnpm dev          # Start all apps
pnpm build        # Build all apps
pnpm lint         # Lint all packages
pnpm typecheck    # Type check all packages
pnpm clean        # Clean all build artifacts
```

## License

MIT

## Contributing

Contributions welcome! Please read CONTRIBUTING.md first.

## Support

- Documentation: https://feedo.app/docs
- Issues: https://github.com/yourusername/feedo/issues
- Discussions: https://github.com/yourusername/feedo/discussions
