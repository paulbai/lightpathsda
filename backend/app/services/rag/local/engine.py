"""
app/services/rag/local/engine.py — pure-Python lexical retrieval (no deps).

A small TF-IDF + cosine search over the public-domain sample corpus, used only
in LOCAL_MODE so the whole chat -> Chain of Evidence flow works offline with no
OpenAI / Pinecone / Anthropic. Standard library only, so it is unit-testable in
isolation (no pydantic/fastapi import).

This is a demonstration retriever, not the production dense-embedding pipeline.
"""

from __future__ import annotations

import math
import re
from collections import Counter
from functools import lru_cache

from app.data.sample_corpus import SAMPLE_CHUNKS

_TOKEN_RE = re.compile(r"[a-z']+")

_STOPWORDS = {
    "the", "and", "for", "are", "but", "not", "you", "your", "with", "that",
    "this", "have", "has", "was", "were", "from", "they", "them", "their",
    "what", "when", "why", "how", "who", "does", "did", "is", "of", "to", "in",
    "on", "it", "a", "an", "as", "we", "our", "us", "do", "be", "by", "or",
    "about", "say", "says", "said", "tell", "me", "can", "i",
}

# Dev-only query expansion so natural questions reach lexically-different texts
# (e.g. "Saturday" -> "sabbath"). LOCAL_MODE heuristic only.
_SYNONYMS: dict[str, list[str]] = {
    "saturday": ["sabbath", "seventh", "day", "rest"],
    "sunday": ["sabbath", "day"],
    "worship": ["sabbath", "holy"],
    "investigative": ["judgment", "sanctuary", "cleansed"],
    "judgement": ["judgment", "sanctuary"],
    "die": ["dead", "death", "sleep", "grave"],
    "death": ["dead", "sleep", "grave"],
    "dying": ["dead", "death"],
    "dead": ["sleep", "grave", "resurrection"],
    "resurrection": ["dead", "sleep", "rise", "awake"],
    "ellen": ["prophecy", "white", "testimony"],
    "egw": ["ellen", "white", "prophecy"],
    "prophet": ["prophecy", "testimony"],
    "saved": ["salvation", "grace", "faith", "justified"],
    "salvation": ["grace", "faith", "justified"],
    "baptism": ["faith", "salvation"],
    "coming": ["clouds", "heaven", "return"],
    "return": ["coming", "clouds"],
    "health": ["body", "temple", "eat", "drink"],
    "diet": ["eat", "drink", "body"],
}


def _tokenize(text: str) -> list[str]:
    return [t for t in _TOKEN_RE.findall(text.lower()) if len(t) > 1 and t not in _STOPWORDS]


def _expand(tokens: list[str]) -> list[str]:
    out = list(tokens)
    for t in tokens:
        out.extend(_SYNONYMS.get(t, []))
    return out


def _normalize(weights: dict[str, float]) -> dict[str, float]:
    norm = math.sqrt(sum(w * w for w in weights.values()))
    if norm == 0:
        return weights
    return {k: v / norm for k, v in weights.items()}


@lru_cache(maxsize=1)
def _index() -> tuple[dict[str, float], list[tuple[dict, dict[str, float]]]]:
    """Build (idf, [(chunk, normalized tf-idf vector)]) once, cached."""
    docs = [(_tokenize(c["text"]), c) for c in SAMPLE_CHUNKS]
    n = len(docs)
    df: Counter[str] = Counter()
    for tokens, _ in docs:
        df.update(set(tokens))
    idf = {term: math.log((n + 1) / (count + 1)) + 1.0 for term, count in df.items()}

    vectors: list[tuple[dict, dict[str, float]]] = []
    for tokens, chunk in docs:
        tf = Counter(tokens)
        vec = {term: freq * idf.get(term, 0.0) for term, freq in tf.items()}
        vectors.append((chunk, _normalize(vec)))
    return idf, vectors


def search(
    query: str,
    allowed_sources: set[str] | None,
    top_k: int,
    min_similarity: float,
) -> list[tuple[dict, float]]:
    """Return up to top_k (chunk, score) pairs above min_similarity."""
    idf, vectors = _index()
    q_tokens = _expand(_tokenize(query))
    if not q_tokens:
        return []
    q_tf = Counter(q_tokens)
    q_vec = _normalize({term: freq * idf.get(term, 0.0) for term, freq in q_tf.items()})

    scored: list[tuple[dict, float]] = []
    for chunk, vec in vectors:
        if allowed_sources is not None and chunk["source_tier"] not in allowed_sources:
            continue
        score = sum(w * vec.get(term, 0.0) for term, w in q_vec.items())
        if score >= min_similarity:
            scored.append((chunk, score))

    scored.sort(key=lambda x: x[1], reverse=True)
    return scored[:top_k]


def compose_answer(results: list[tuple[dict, float]]) -> str:
    """Stitch the retrieved passages into a cited, non-authoritative answer.

    Extractive by design: it only restates retrieved text, so the
    anti-hallucination guarantee holds trivially and every claim is cited.
    """
    if not results:
        return ""
    lead = "Our sources speak to this directly:"
    body = "\n\n".join(f"{chunk['text']} [{i}]" for i, (chunk, _) in enumerate(results, 1))
    return f"{lead}\n\n{body}"


def stream_tokens(text: str):
    """Yield the answer in small pieces to simulate token streaming."""
    for piece in re.findall(r"\S+\s*|\n+", text):
        yield piece
