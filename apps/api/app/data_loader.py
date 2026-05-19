from __future__ import annotations

import math
import re
from collections import Counter, defaultdict
from functools import lru_cache
from pathlib import Path

import polars as pl

from app.config import settings


THEME_KEYWORDS: dict[str, list[str]] = {
    "Career Growth": [
        "career", "job", "work", "profession", "opportunity", "success", "business",
        "startup", "company", "leader", "leadership", "ambition", "mentor", "network",
    ],
    "Learning": [
        "learn", "learning", "study", "skill", "practice", "read", "school", "education",
        "knowledge", "curious", "curiosity", "question", "tutorial", "feedback",
    ],
    "Mental Health": [
        "mind", "mental", "stress", "anxiety", "rest", "sleep", "peace", "therapy",
        "emotion", "feelings", "clarity", "patience",
    ],
    "Relationships": [
        "people", "friend", "family", "relationship", "listen", "community", "connection",
        "trust", "kind", "honest", "care",
    ],
    "Discipline": [
        "discipline", "habit", "routine", "consistent", "focus", "effort", "commitment",
        "environment", "attention", "repetition",
    ],
    "Failure and Resilience": [
        "failure", "fail", "mistake", "risk", "resilience", "try", "again", "challenge",
        "struggle", "wrong", "evidence", "change",
    ],
    "Creativity": [
        "create", "creative", "creativity", "art", "design", "write", "music", "build",
        "imagine", "idea", "taste", "details",
    ],
    "Health": [
        "health", "body", "exercise", "food", "fitness", "doctor", "medical", "wellness",
        "sleep", "public health",
    ],
    "Money": [
        "money", "spend", "earn", "financial", "invest", "saving", "budget", "basics",
    ],
}

TONE_KEYWORDS: dict[str, list[str]] = {
    "Motivational": ["believe", "dream", "success", "possible", "confidence", "courage", "braver"],
    "Practical": ["do", "build", "practice", "start", "focus", "learn", "work", "useful"],
    "Reflective": ["remember", "understand", "realize", "meaning", "life", "think", "notice"],
    "Cautionary": ["avoid", "never", "careful", "mistake", "risk", "problem"],
    "Encouraging": ["you can", "keep", "hope", "trust", "continue", "return"],
}

STOPWORDS = {
    "the", "and", "for", "you", "your", "are", "was", "were", "with", "that", "this",
    "have", "from", "not", "but", "they", "them", "will", "can", "about", "into", "when",
    "what", "who", "how", "why", "just", "like", "one", "all", "get", "make", "more",
    "because", "before", "after", "than", "then", "only", "often", "very", "every", "also",
}


def clean_text(value: object) -> str:
    if value is None:
        return ""
    text = str(value)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def infer_theme(quote: str) -> str:
    quote_lower = quote.lower()
    best_theme = "General Advice"
    best_score = 0

    for theme, keywords in THEME_KEYWORDS.items():
        score = sum(1 for keyword in keywords if keyword in quote_lower)
        if score > best_score:
            best_theme = theme
            best_score = score

    return best_theme


def infer_tone(quote: str) -> str:
    quote_lower = quote.lower()
    best_tone = "Neutral"
    best_score = 0

    for tone, keywords in TONE_KEYWORDS.items():
        score = sum(1 for keyword in keywords if keyword in quote_lower)
        if score > best_score:
            best_tone = tone
            best_score = score

    return best_tone


def extract_keywords(quote: str, limit: int = 6) -> list[str]:
    words = re.findall(r"[a-zA-Z]{4,}", quote.lower())
    filtered = [word for word in words if word not in STOPWORDS]
    counts = Counter(filtered)
    return [word for word, _count in counts.most_common(limit)]


@lru_cache(maxsize=1)
def load_quotes() -> list[dict]:
    path = Path(settings.dataset_path)

    if not path.exists():
        raise FileNotFoundError(f"Dataset not found: {path.resolve()}")

    df = pl.read_csv(path)
    df = df.rename({column: column.strip() for column in df.columns})

    if settings.guest_column not in df.columns:
        raise ValueError(
            f"Guest column '{settings.guest_column}' was not found. Available columns: {df.columns}"
        )

    if settings.quote_column not in df.columns:
        raise ValueError(
            f"Quote column '{settings.quote_column}' was not found. Available columns: {df.columns}"
        )

    selected = df.select(
        pl.col(settings.guest_column).cast(pl.Utf8).alias("guest_experience_expert_field"),
        pl.col(settings.quote_column).cast(pl.Utf8).alias("advice_quote"),
    ).unique(subset=["advice_quote"])

    quotes: list[dict] = []

    for index, row in enumerate(selected.iter_rows(named=True)):
        guest = clean_text(row["guest_experience_expert_field"])
        quote = clean_text(row["advice_quote"])

        if not quote:
            continue

        quotes.append(
            {
                "id": len(quotes),
                "guest_experience_expert_field": guest or "Unknown",
                "advice_quote": quote,
                "theme": infer_theme(quote),
                "tone": infer_tone(quote),
                "keywords": extract_keywords(quote),
                "quote_length": len(quote.split()),
            }
        )

    return quotes


def filter_quotes(
    quotes: list[dict],
    theme: str | None = None,
    expert: str | None = None,
    tone: str | None = None,
    keyword: str | None = None,
    q: str | None = None,
) -> list[dict]:
    filtered = quotes

    if theme:
        filtered = [quote for quote in filtered if quote["theme"].lower() == theme.lower()]

    if expert:
        filtered = [
            quote
            for quote in filtered
            if expert.lower() in quote["guest_experience_expert_field"].lower()
        ]

    if tone:
        filtered = [quote for quote in filtered if quote["tone"].lower() == tone.lower()]

    if keyword:
        filtered = [
            quote
            for quote in filtered
            if keyword.lower() in [word.lower() for word in quote["keywords"]]
        ]

    if q:
        query = q.lower()
        filtered = [
            quote
            for quote in filtered
            if query in quote["advice_quote"].lower()
            or query in quote["guest_experience_expert_field"].lower()
            or query in quote["theme"].lower()
            or query in quote["tone"].lower()
            or any(query in word.lower() for word in quote["keywords"])
        ]

    return filtered


def count_by_field(quotes: list[dict], field: str, limit: int | None = None) -> list[dict]:
    counts = Counter(quote[field] for quote in quotes)
    items = [{"name": name, "value": count} for name, count in counts.most_common(limit)]
    return items


def keyword_counts(quotes: list[dict], limit: int = 50) -> list[dict]:
    counts: Counter[str] = Counter()
    for quote in quotes:
        counts.update(quote["keywords"])
    return [{"name": name, "value": count} for name, count in counts.most_common(limit)]


def theme_expert_edges(quotes: list[dict], limit: int = 80) -> list[dict]:
    counts: Counter[tuple[str, str]] = Counter()
    for quote in quotes:
        counts[(quote["guest_experience_expert_field"], quote["theme"])] += 1

    return [
        {"source": expert, "target": theme, "value": value}
        for (expert, theme), value in counts.most_common(limit)
    ]


def treemap_data(quotes: list[dict]) -> dict:
    children = count_by_field(quotes, "theme")
    return {"name": "All Advice", "children": children}


def network_data(quotes: list[dict], max_nodes: int = 80) -> dict:
    node_weights: Counter[str] = Counter()
    edge_weights: Counter[tuple[str, str]] = Counter()

    for quote in quotes:
        expert = quote["guest_experience_expert_field"]
        theme = quote["theme"]
        node_weights[expert] += 1
        node_weights[theme] += 1
        edge_weights[(expert, theme)] += 1

        for keyword in quote["keywords"][:3]:
            node_weights[keyword] += 1
            edge_weights[(theme, keyword)] += 1

    top_nodes = {name for name, _count in node_weights.most_common(max_nodes)}

    nodes = [
        {
            "id": name,
            "name": name,
            "value": value,
            "category": "theme" if name in THEME_KEYWORDS or name == "General Advice" else "item",
        }
        for name, value in node_weights.most_common(max_nodes)
    ]

    links = [
        {"source": source, "target": target, "value": value}
        for (source, target), value in edge_weights.most_common(120)
        if source in top_nodes and target in top_nodes
    ]

    return {"nodes": nodes, "links": links}


def quote_map_points(quotes: list[dict]) -> list[dict]:
    themes = sorted({quote["theme"] for quote in quotes})
    theme_index = {theme: index for index, theme in enumerate(themes)}
    theme_counts: defaultdict[str, int] = defaultdict(int)

    points: list[dict] = []
    radius = 10.0

    for quote in quotes:
        theme = quote["theme"]
        base_angle = (theme_index[theme] / max(len(themes), 1)) * math.tau
        offset = theme_counts[theme]
        theme_counts[theme] += 1

        local_angle = offset * 1.618
        local_radius = 0.5 + math.sqrt(offset + 1) * 0.8

        x = math.cos(base_angle) * radius + math.cos(local_angle) * local_radius
        y = math.sin(base_angle) * radius + math.sin(local_angle) * local_radius

        points.append(
            {
                "id": quote["id"],
                "x": round(x, 3),
                "y": round(y, 3),
                "theme": theme,
                "tone": quote["tone"],
                "expert": quote["guest_experience_expert_field"],
                "quote": quote["advice_quote"],
            }
        )

    return points
