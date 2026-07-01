"""
app/services/rag/reranker.py — cross-encoder reranking.

Uses LlamaIndex SentenceTransformerRerank to reorder the merged Pinecone
candidates by relevance to the query and trim to the final top_k (default 7,
Technical Architecture §7.3).

IMPORTANT: the reranker reorders and selects, but the cosine `score` from
Pinecone is preserved on each returned chunk. The 0.72 threshold gate and the
confidence tiers (§7.5) are computed from that cosine score, NOT from the
cross-encoder's relevance score.
"""

from __future__ import annotations

from functools import lru_cache
from typing import Optional

from app.config import settings
from app.models.domain import RetrievedChunk

RERANK_MODEL = "cross-encoder/ms-marco-MiniLM-L-2-v2"


@lru_cache(maxsize=1)
def _reranker(top_n: int):
    from llama_index.postprocessor.sbert_rerank import SentenceTransformerRerank

    return SentenceTransformerRerank(model=RERANK_MODEL, top_n=top_n)


def rerank(
    query: str,
    chunks: list[RetrievedChunk],
    top_k: Optional[int] = None,
) -> list[RetrievedChunk]:
    """Return the top_k chunks most relevant to `query`, cosine score intact."""
    top_k = top_k or settings.RAG_TOP_K_FINAL
    if not chunks:
        return []

    from llama_index.core.schema import NodeWithScore, QueryBundle, TextNode

    # Map chunk_id -> original chunk so we can restore cosine scores after rerank.
    by_id = {c.chunk_id: c for c in chunks}
    nodes = [
        NodeWithScore(
            node=TextNode(id_=c.chunk_id, text=c.text, metadata=c.metadata),
            score=c.score,
        )
        for c in chunks
    ]

    reranked = _reranker(top_k).postprocess_nodes(
        nodes, query_bundle=QueryBundle(query_str=query)
    )

    # Restore the original RetrievedChunk (with its cosine score) in reranked order.
    ordered: list[RetrievedChunk] = []
    for node in reranked:
        original = by_id.get(node.node.node_id)
        if original is not None:
            ordered.append(original)
    return ordered[:top_k]
