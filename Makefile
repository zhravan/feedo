.PHONY: help setup dev prod clean

help:
	@echo "Feedo - Production-grade RSS Reader"
	@echo ""
	@echo "Commands:"
	@echo "  make setup    - Install dependencies and setup environment"
	@echo "  make dev      - Run full dev environment (Docker + hot reload)"
	@echo "  make prod     - Run production environment (Docker)"
	@echo "  make clean    - Clean all build artifacts and containers"

setup:
	@echo "Setting up Feedo..."
	@command -v pnpm >/dev/null 2>&1 || (echo "Error: pnpm not found. Install with: npm i -g pnpm" && exit 1)
	@command -v docker >/dev/null 2>&1 || (echo "Error: docker not found. Install Docker Desktop" && exit 1)
	@command -v poetry >/dev/null 2>&1 || (curl -sSL https://install.python-poetry.org | python3 -)
	@test -f .env || (cp .env.example .env && echo "Created .env")
	@test -f infra/.env || (cd infra && cp .env.example .env && echo "Created infra/.env")
	@test -f apps/web/.env || (cd apps/web && cp .env.example .env && echo "Created apps/web/.env")
	@test -f apps/worker/.env || (cd apps/worker && cp .env.example .env && echo "Created apps/worker/.env")
	@test -f packages/db/.env || (cd packages/db && cp .env.example .env && echo "Created packages/db/.env")
	@echo "Configure SMTP settings in .env files"
	pnpm install
	@echo "✓ Setup complete!"

dev:
	@echo "Starting development environment..."
	@cd infra && docker-compose up -d postgres redis meilisearch
	@echo "Waiting for services..."
	@sleep 5
	@cd packages/db && pnpm prisma migrate dev --name init || true
	@echo ""
	@echo "Starting services..."
	@echo "  - Web:    http://localhost:3000"
	@echo "  - Worker: http://localhost:8000"
	@echo ""
	@echo "Run in separate terminals:"
	@echo "  Terminal 1: cd apps/worker && poetry run python main.py"
	@echo "  Terminal 2: cd apps/web && pnpm dev"

prod:
	@echo "Starting production environment..."
	@test -f infra/.env || (echo "Error: infra/.env not found. Run 'make setup' first" && exit 1)
	@cd infra && docker-compose up -d --build
	@echo "Waiting for services to start..."
	@sleep 10
	@cd infra && docker-compose exec -T web sh -c "cd packages/db && npx prisma migrate deploy" || true
	@echo ""
	@echo "✓ Production environment running:"
	@echo "  - Web:    http://localhost:3000"
	@echo "  - Worker: http://localhost:8000"
	@echo ""
	@echo "View logs: cd infra && docker-compose logs -f"

clean:
	@echo "Cleaning build artifacts..."
	pnpm clean || true
	rm -rf apps/web/.next
	rm -rf apps/worker/__pycache__
	@echo "Stopping containers..."
	@cd infra && docker-compose down || true
	@echo "✓ Clean complete"

