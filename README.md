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

### Quick Start (Docker - Recommended)

This is the easiest way to get started. Everything runs in Docker.

```bash
# 1. Fork the repository
# Go to https://github.com/yourusername/feedo and click "Fork"

# 2. Clone your fork
git clone https://github.com/zhravan/feedo.git
cd feedo

# 3. Configure environment
cd infra
cp .env.example .env
# Edit .env with your SMTP settings for email magic links

# 4. Start all services
docker-compose up -d

# 5. Wait for services to be ready (check logs)
docker-compose logs -f

# 6. Run database migrations
docker-compose exec web sh -c "cd packages/db && npx prisma migrate deploy"

# 7. Optional: Seed demo data
docker-compose exec web sh -c "cd packages/db && npx prisma db seed"

# 8. Access the app
# Web: http://localhost:3000
# Worker API: http://localhost:8000
```

### Local Development (Without Docker)

For development with hot reload and faster iteration:

```bash
# 1. Fork the repository
# Go to https://github.com/yourusername/feedo and click "Fork"

# 2. Clone your fork and install
git clone https://github.com/zhravan/feedo.git
cd feedo
pnpm install

# 3. Start infrastructure only
cd infra
docker-compose up -d postgres redis meilisearch

# 4. Setup environment
cd ..
cp .env.example .env
# Edit .env with your configuration

# 5. Database setup
cd packages/db
pnpm prisma migrate dev
pnpm db:seed

# 6. Start worker (in one terminal)
cd ../../apps/worker
poetry install
poetry run playwright install chromium
poetry run python main.py

# 7. Start web app (in another terminal)
cd ../../apps/web
pnpm dev
```

Access:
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

### Docker Development

```bash
# Start all services
cd infra
docker-compose up -d

# Rebuild after code changes
docker-compose up -d --build web    # Rebuild web
docker-compose up -d --build worker # Rebuild worker

# View logs
docker-compose logs -f web
docker-compose logs -f worker

# Execute commands in containers
docker-compose exec web sh
docker-compose exec worker sh

# Stop all services
docker-compose down
```

### Local Development

#### Web App

```bash
cd apps/web
pnpm dev          # Start dev server
pnpm build        # Build for production
pnpm lint         # Lint code
pnpm typecheck    # Type check
```

#### Worker

```bash
cd apps/worker
poetry install                 # Install dependencies
poetry run python main.py      # Start server
poetry add package-name        # Add dependency
```

#### Database

```bash
cd packages/db
pnpm prisma generate           # Generate Prisma Client
pnpm prisma migrate dev        # Create migration
pnpm prisma db push            # Push without migration
pnpm prisma studio             # Open studio
pnpm db:seed                   # Seed database
```

### Monorepo Commands

```bash
pnpm dev          # Start all apps (local dev only)
pnpm build        # Build all apps
pnpm lint         # Lint all packages
pnpm typecheck    # Type check all packages
pnpm clean        # Clean all build artifacts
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

### Docker Deployment (Recommended)

The entire stack can be deployed using Docker Compose:

```bash
# Production deployment
cd infra
docker-compose -f docker-compose.yml up -d

# Or with custom production config
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

Ensure you set proper environment variables in production:
- Strong `NEXTAUTH_SECRET`
- Production `DATABASE_URL`
- Valid SMTP credentials
- Secure `WORKER_API_KEY`
- Production domain in `NEXTAUTH_URL`

### Traditional Deployment

#### Web App

Deploy to Vercel, Netlify, or any Node.js host:

```bash
cd apps/web
pnpm build
```

#### Worker

Deploy to any Python host or container platform:

```bash
cd apps/worker
docker build -t feedo-worker .
docker push your-registry/feedo-worker
```

#### Database

Use managed PostgreSQL (Supabase, AWS RDS, etc.):

```bash
# Set production DATABASE_URL
export DATABASE_URL="postgresql://..."

# Run migrations
cd packages/db
pnpm prisma migrate deploy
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
