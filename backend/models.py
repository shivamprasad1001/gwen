from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field, field_validator


class HistoryTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    session_id: Optional[str] = Field(default=None, max_length=128)
    client_id: Optional[str] = Field(default=None, max_length=128)
    message: str = Field(..., min_length=1, max_length=2000)
    history: List[HistoryTurn] = Field(default_factory=list, max_length=20)
    app_id: Optional[str] = Field(default="default", max_length=64)

    @field_validator("message")
    @classmethod
    def message_must_not_be_blank(cls, v: str) -> str:
        stripped = v.strip()
        if not stripped:
            raise ValueError("message must not be empty or whitespace only")
        return stripped


class SourceCitation(BaseModel):
    source: str
    section: str = ""
    score: float = 0.0


class ChatResponse(BaseModel):
    reply: str
    session_id: str
    message_id: str = ""
    provider: str = ""
    sources: List[SourceCitation] = Field(default_factory=list)


class FeedbackRequest(BaseModel):
    session_id: Optional[str] = Field(default=None, max_length=128)
    message_id: str = Field(..., min_length=1, max_length=128)
    rating: Literal["up", "down"]
    question: str = Field(default="", max_length=2000)
    answer: str = Field(default="", max_length=8000)
    provider: str = Field(default="", max_length=64)
    retrieved_chunks: List[Dict[str, Any]] = Field(default_factory=list, max_length=10)
    comment: str = Field(default="", max_length=1000)


class HealthResponse(BaseModel):
    status: str
    mongodb: str
    pinecone: str
    knowledge_loaded: bool
    active_models: Dict[str, Any] = Field(default_factory=dict)
