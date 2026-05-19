from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from app.cache import cache, cached
from app.config import settings
from app.data_loader import (
    count_by_field,
    filter_quotes,
    keyword_counts,
    load_quotes,
    network_data,
    quote_map_points,
    theme_expert_edges,
    treemap_data,
)
from app.schemas import Overview, PaginatedQuotes, Quote

app = FastAPI(
    title="Advice Atlas API",
    description="A small analytics API for exploring podcast advice quotes.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin, "http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "cache_backend": settings.cache_backend}


@app.get("/api/quotes", response_model=PaginatedQuotes)
def list_quotes(
    theme: str | None = None,
    expert: str | None = None,
    tone: str | None = None,
    keyword: str | None = None,
    q: str | None = None,
    limit: int = Query(default=24, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> dict:
    quotes = load_quotes()
    filtered = filter_quotes(
        quotes=quotes,
        theme=theme,
        expert=expert,
        tone=tone,
        keyword=keyword,
        q=q,
    )

    return {"total": len(filtered), "items": filtered[offset : offset + limit]}


@app.get("/api/quotes/{quote_id}", response_model=Quote)
def get_quote(quote_id: int) -> dict:
    quotes = load_quotes()
    for quote in quotes:
        if quote["id"] == quote_id:
            return quote
    raise HTTPException(status_code=404, detail="Quote not found")


@app.get("/api/analytics/overview", response_model=Overview)
@cached("overview", ttl_seconds=300)
def overview() -> dict:
    quotes = load_quotes()
    themes = {quote["theme"] for quote in quotes}
    experts = {quote["guest_experience_expert_field"] for quote in quotes}
    keywords = {keyword for quote in quotes for keyword in quote["keywords"]}

    average_quote_length = 0.0
    if quotes:
        average_quote_length = sum(quote["quote_length"] for quote in quotes) / len(quotes)

    return {
        "total_quotes": len(quotes),
        "total_themes": len(themes),
        "total_expert_fields": len(experts),
        "total_keywords": len(keywords),
        "average_quote_length": round(average_quote_length, 2),
    }


@app.get("/api/analytics/themes")
@cached("themes", ttl_seconds=300)
def themes() -> list[dict]:
    return count_by_field(load_quotes(), "theme")


@app.get("/api/analytics/tones")
@cached("tones", ttl_seconds=300)
def tones() -> list[dict]:
    return count_by_field(load_quotes(), "tone")


@app.get("/api/analytics/experts")
@cached("experts", ttl_seconds=300)
def experts(limit: int = Query(default=25, ge=1, le=100)) -> list[dict]:
    return count_by_field(load_quotes(), "guest_experience_expert_field", limit=limit)


@app.get("/api/analytics/keywords")
@cached("keywords", ttl_seconds=300)
def keywords(limit: int = Query(default=50, ge=1, le=100)) -> list[dict]:
    return keyword_counts(load_quotes(), limit=limit)


@app.get("/api/analytics/theme-expert")
@cached("theme-expert", ttl_seconds=300)
def theme_expert() -> list[dict]:
    return theme_expert_edges(load_quotes())


@app.get("/api/analytics/treemap")
@cached("treemap", ttl_seconds=300)
def treemap() -> dict:
    return treemap_data(load_quotes())


@app.get("/api/analytics/network")
@cached("network", ttl_seconds=300)
def network() -> dict:
    return network_data(load_quotes())


@app.get("/api/analytics/quote-map")
@cached("quote-map", ttl_seconds=300)
def quote_map() -> list[dict]:
    return quote_map_points(load_quotes())


@app.post("/api/admin/reload")
def reload_dataset() -> dict:
    load_quotes.cache_clear()
    cache.clear()
    quotes = load_quotes()
    return {"status": "reloaded", "total_quotes": len(quotes)}
