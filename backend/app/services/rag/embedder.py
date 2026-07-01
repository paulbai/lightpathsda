"""
app/services/rag/embedder.py — query embedding.

Wraps OpenAI text-embedding-3-small (1536 dims). Used at query time to embed
the user's question before the Pinecone search. The same model embeds the
corpus at ingest time (scripts/ingest/*) so query and corpus share a space.
"""

from __future__ import annotations

from functools import lru_cache
from typing import TYPE_CHECKING

from app.config import settings

EMBEDDING_MODEL = "text-embedding-3-small"
EMBEDDING_DIMENSIONS = 1536

if TYPE_CHECKING:
    from openai import OpenAI


@lru_cache(maxsize=1)
def _client() -> "OpenAI":
    from openai import OpenAI

    return OpenAI(api_key=settings.OPENAI_API_KEY)


def embed_query(text: str) -> list[float]:
    """Return the 1536-dim embedding for a single query string."""
    response = _client().embeddings.create(model=EMBEDDING_MODEL, input=text)
    return response.data[0].embedding
