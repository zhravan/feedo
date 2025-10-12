# Feedo Infrastructure

Docker Compose setup for local development environment.

## Services

- **PostgreSQL** (Supabase): Primary database
- **Redis**: Caching and queue management
- **MeiliSearch**: Fast search engine (optional)
- **Worker**: FastAPI service for feed processing

## Quick Start

```bash
cd infra
docker-compose up -d
```

## Service Endpoints

- PostgreSQL: `localhost:5432`
  - Database: `feedo`
  - User: `postgres`
  - Password: `postgres`

- Redis: `localhost:6379`

- MeiliSearch: `http://localhost:7700`
  - Master Key: `masterKey`

- Worker API: `http://localhost:8000`

## Commands

```bash
docker-compose up -d       # Start all services
docker-compose down        # Stop all services
docker-compose down -v     # Stop and remove volumes
docker-compose logs -f     # Follow logs
docker-compose ps          # Check service status
```

## Database Setup

After starting services, run migrations:

```bash
cd ../packages/db
pnpm prisma migrate dev
pnpm db:seed
```

