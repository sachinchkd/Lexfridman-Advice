from pydantic import BaseModel


class Quote(BaseModel):
    id: int
    guest_experience_expert_field: str
    advice_quote: str
    theme: str
    tone: str
    keywords: list[str]
    quote_length: int


class PaginatedQuotes(BaseModel):
    total: int
    items: list[Quote]


class CountItem(BaseModel):
    name: str
    value: int


class Overview(BaseModel):
    total_quotes: int
    total_themes: int
    total_expert_fields: int
    total_keywords: int
    average_quote_length: float


class SankeyEdge(BaseModel):
    source: str
    target: str
    value: int


class QuoteMapPoint(BaseModel):
    id: int
    x: float
    y: float
    theme: str
    tone: str
    expert: str
    quote: str
