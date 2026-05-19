from __future__ import annotations

import json
import time
from functools import wraps
from typing import Any

import redis

from app.config import settings


class MemoryCache:
    def __init__(self) -> None:
        self._store: dict[str, tuple[float, Any]] = {}

    def get(self, key: str) -> Any | None:
        item = self._store.get(key)
        if item is None:
            return None

        expires_at, value = item
        if expires_at < time.time():
            self._store.pop(key, None)
            return None

        return value

    def set(self, key: str, value: Any, ttl_seconds: int = 300) -> None:
        self._store[key] = (time.time() + ttl_seconds, value)

    def clear(self) -> None:
        self._store.clear()


class RedisCache:
    def __init__(self, url: str) -> None:
        self.client = redis.from_url(url, decode_responses=True)

    def get(self, key: str) -> Any | None:
        raw = self.client.get(key)
        if raw is None:
            return None
        return json.loads(raw)

    def set(self, key: str, value: Any, ttl_seconds: int = 300) -> None:
        self.client.setex(key, ttl_seconds, json.dumps(value))

    def clear(self) -> None:
        for key in self.client.scan_iter("advice-atlas:*"):
            self.client.delete(key)


def build_cache() -> MemoryCache | RedisCache:
    if settings.cache_backend.lower() == "redis":
        return RedisCache(settings.redis_url)
    return MemoryCache()


cache = build_cache()


def cached(key: str, ttl_seconds: int = 300):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            cache_key = f"advice-atlas:{key}:{args}:{kwargs}"
            cached_value = cache.get(cache_key)
            if cached_value is not None:
                return cached_value

            value = func(*args, **kwargs)
            cache.set(cache_key, value, ttl_seconds=ttl_seconds)
            return value

        return wrapper

    return decorator
