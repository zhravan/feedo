from fastapi import FastAPI, HTTPException, Depends, Header
from pydantic import BaseModel, HttpUrl
import feedparser
from readability import Document
import httpx
from datetime import datetime
from urllib.parse import urlparse
import os

app = FastAPI(title="Feedo Worker", version="1.0.0")

WORKER_API_KEY = os.getenv("WORKER_API_KEY", "dev-key")

def verify_api_key(x_api_key: str = Header(...)):
    if x_api_key != WORKER_API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API key")
    return x_api_key

class FeedIngestRequest(BaseModel):
    feed_url: HttpUrl
    etag: str | None = None
    last_modified: str | None = None

class FullTextRequest(BaseModel):
    url: HttpUrl

class FeedEntry(BaseModel):
    guid: str
    title: str
    link: str
    author: str | None = None
    published: str | None = None
    summary: str | None = None
    content: str | None = None

class FeedIngestResponse(BaseModel):
    title: str
    link: str
    entries: list[FeedEntry]
    etag: str | None = None
    last_modified: str | None = None

class FullTextResponse(BaseModel):
    content_html: str
    content_text: str
    image_url: str | None = None
    paywall_flag: bool
    source: str

@app.get("/")
async def root():
    return {"service": "Feedo Worker", "status": "running"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

@app.post("/ingest/fetch", response_model=FeedIngestResponse)
async def fetch_feed(
    request: FeedIngestRequest,
    api_key: str = Depends(verify_api_key)
):
    try:
        headers = {}
        if request.etag:
            headers["If-None-Match"] = request.etag
        if request.last_modified:
            headers["If-Modified-Since"] = request.last_modified

        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(str(request.feed_url), headers=headers)
            
            if response.status_code == 304:
                return FeedIngestResponse(
                    title="",
                    link="",
                    entries=[],
                    etag=request.etag,
                    last_modified=request.last_modified
                )

            feed_data = response.text

        feed = feedparser.parse(feed_data)

        if not feed.entries:
            raise HTTPException(status_code=400, detail="No entries found in feed")

        entries = []
        for entry in feed.entries[:50]:
            guid = getattr(entry, "id", entry.link)
            title = getattr(entry, "title", "Untitled")
            link = getattr(entry, "link", "")
            author = getattr(entry, "author", None)
            published = None
            
            if hasattr(entry, "published_parsed") and entry.published_parsed:
                published = datetime(*entry.published_parsed[:6]).isoformat()
            
            summary = getattr(entry, "summary", None)
            content = None
            if hasattr(entry, "content") and entry.content:
                content = entry.content[0].get("value", None)

            entries.append(FeedEntry(
                guid=guid,
                title=title,
                link=link,
                author=author,
                published=published,
                summary=summary,
                content=content
            ))

        feed_title = feed.feed.get("title", "Untitled Feed")
        feed_link = feed.feed.get("link", str(request.feed_url))
        
        etag = response.headers.get("ETag")
        last_modified = response.headers.get("Last-Modified")

        return FeedIngestResponse(
            title=feed_title,
            link=feed_link,
            entries=entries,
            etag=etag,
            last_modified=last_modified
        )

    except httpx.HTTPError as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch feed: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing feed: {str(e)}")

@app.post("/extract/fulltext", response_model=FullTextResponse)
async def extract_fulltext(
    request: FullTextRequest,
    api_key: str = Depends(verify_api_key)
):
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(str(request.url))
            html = response.text

        doc = Document(html)
        content_html = doc.summary()
        content_text = doc.summary(html_partial=False)

        paywall_indicators = [
            "subscribe to read",
            "subscription required",
            "paywall",
            "premium content",
            "member-only",
        ]
        
        paywall_flag = any(
            indicator in content_text.lower() 
            for indicator in paywall_indicators
        )

        return FullTextResponse(
            content_html=content_html,
            content_text=content_text,
            image_url=None,
            paywall_flag=paywall_flag,
            source="readability"
        )

    except Exception as e:
        raise HTTPException(
            status_code=500, 
            detail=f"Failed to extract content: {str(e)}"
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

