# Feedo Worker

FastAPI service for RSS feed fetching and full-text extraction.

## Features

- RSS/Atom feed parsing with caching (ETag/Last-Modified)
- Full-text content extraction using Readability
- Paywall detection
- API key authentication

## Development

```bash
pip install -r requirements.txt
python main.py
```

## Docker

```bash
docker build -t feedo-worker .
docker run -p 8000:8000 -e WORKER_API_KEY=your-key feedo-worker
```

## API Endpoints

### POST /ingest/fetch
Fetch and parse RSS/Atom feeds

### POST /extract/fulltext
Extract full-text content from article URLs

