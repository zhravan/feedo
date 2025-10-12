# Feedo Infrastructure

Docker Compose setup for complete development and production environment.

## Services

- **PostgreSQL** (Supabase): Primary database
- **Redis**: Caching and queue management
- **MeiliSearch**: Fast search engine (optional)
- **Worker**: FastAPI service for feed processing
- **Web**: Next.js web application

## Quick Start

### Environment Setup

```bash
cd infra
cp .env.example .env
```

Edit `.env` with your configuration (especially SMTP settings for email magic links).

### Start All Services

```bash
docker-compose up -d
```

This will build and start all services including the web app and worker.

### First Time Setup

Wait for all services to be healthy, then run migrations:

```bash
# Wait for postgres to be ready
docker-compose logs -f postgres

# In a new terminal, run migrations
docker-compose exec web sh -c "cd packages/db && npx prisma migrate deploy"

# Optional: Seed demo data
docker-compose exec web sh -c "cd packages/db && npx prisma db seed"
```

## Service Endpoints

- **Web App**: `http://localhost:3000`
- **Worker API**: `http://localhost:8000`
- **PostgreSQL**: `localhost:5432`
  - Database: `feedo`
  - User: `postgres`
  - Password: `postgres`
- **Redis**: `localhost:6379`
- **MeiliSearch**: `http://localhost:7700`
  - Master Key: `masterKey`

## Commands

```bash
# Start all services
docker-compose up -d

# Start with rebuild
docker-compose up -d --build

# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Follow logs
docker-compose logs -f

# Follow specific service logs
docker-compose logs -f web
docker-compose logs -f worker

# Check service status
docker-compose ps

# Restart a service
docker-compose restart web

# Execute command in running container
docker-compose exec web sh
docker-compose exec worker sh
```

## Development Workflow

### Rebuild After Code Changes

```bash
# Rebuild and restart web
docker-compose up -d --build web

# Rebuild and restart worker
docker-compose up -d --build worker
```

### Database Migrations

```bash
# Create new migration
docker-compose exec web sh -c "cd packages/db && npx prisma migrate dev --name migration_name"

# Apply migrations
docker-compose exec web sh -c "cd packages/db && npx prisma migrate deploy"

# Open Prisma Studio
docker-compose exec web sh -c "cd packages/db && npx prisma studio"
```

### Worker Package Management

The worker uses Poetry for dependency management:

```bash
# Add new package
docker-compose exec worker poetry add package-name

# Update dependencies
docker-compose exec worker poetry update

# Install dependencies
docker-compose exec worker poetry install
```

## Production Deployment

For production, ensure you:

1. Set strong `NEXTAUTH_SECRET`
2. Configure proper SMTP settings
3. Use production database (not localhost)
4. Set `MEILI_ENV=production` and proper master key
5. Enable SSL/TLS for all services
6. Use proper secrets management
7. Set up proper backup for volumes

```bash
# Production start
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## Troubleshooting

### Services won't start

```bash
# Check logs
docker-compose logs

# Rebuild from scratch
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

### Database connection issues

```bash
# Check postgres health
docker-compose exec postgres pg_isready -U postgres

# Connect to database
docker-compose exec postgres psql -U postgres -d feedo
```

### Web app not accessible

```bash
# Check if port is in use
lsof -i :3000

# Check container logs
docker-compose logs web
```

