# Feedo Worker

FastAPI service for RSS feed fetching and full-text extraction.

## Features

- RSS/Atom feed parsing with caching (ETag/Last-Modified)
- Full-text content extraction using Readability
- Paywall detection
- API key authentication

## Development

This project uses Poetry for dependency management.

### Setup

```bash
poetry install
poetry run playwright install chromium
```

### Run

```bash
poetry run python main.py
```

Or with uvicorn directly:

```bash
poetry run uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Add Dependencies

```bash
poetry add package-name
poetry add --group dev package-name-dev
```

## Docker

```bash
docker build -t feedo-worker .
docker run -p 8000:8000 -e WORKER_API_KEY=your-key feedo-worker
```

Or use docker-compose from the infra directory:

```bash
cd ../../infra
docker-compose up worker
```

## API Endpoints

### GET /
Health check

### GET /health
Health check endpoint

### POST /ingest/fetch
Fetch and parse RSS/Atom feeds

Request body:
```json
{
  "feed_url": "https://example.com/feed.xml",
  "etag": "optional-etag",
  "last_modified": "optional-last-modified"
}
```

### POST /extract/fulltext
Extract full-text content from article URLs

Request body:
```json
{
  "url": "https://example.com/article"
}
```

## Environment Variables

- `WORKER_API_KEY`: API key for authentication (required)
- `REDIS_URL`: Redis connection URL (optional)

