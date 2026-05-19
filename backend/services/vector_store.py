import os
import re
import math
import time
from dataclasses import dataclass, field
from collections import Counter
from typing import Dict, Iterable, List

from langchain_core.documents import Document
from langchain_openai import OpenAIEmbeddings
from openai import AuthenticationError, BadRequestError, OpenAIError, RateLimitError

try:
    from langchain_community.vectorstores import FAISS
except ImportError:  # pragma: no cover - dependency is declared in requirements
    FAISS = None

try:
    from langchain_text_splitters import RecursiveCharacterTextSplitter
except ImportError:
    from langchain.text_splitter import RecursiveCharacterTextSplitter


def _has_openai_key() -> bool:
    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    return bool(api_key and api_key != "your_openai_api_key_here")


def _clean_model_name(value: str | None, fallback: str) -> str:
    return (value or fallback).strip().strip("\"'")


def _classify_embedding_error(error: Exception) -> str:
    if isinstance(error, AuthenticationError):
        return "authentication_failed"
    if isinstance(error, RateLimitError):
        text = str(error).lower()
        if "insufficient_quota" in text or "quota" in text:
            return "insufficient_quota"
        return "rate_limited"
    if isinstance(error, BadRequestError):
        text = str(error).lower()
        if "model" in text:
            return "invalid_or_unavailable_model"
        return "bad_request"
    if isinstance(error, OpenAIError):
        return error.__class__.__name__
    return error.__class__.__name__


def _remember_embedding_error(error: Exception) -> None:
    global _embeddings_disabled_until, _embeddings_last_error
    _embeddings_last_error = _classify_embedding_error(error)
    _embeddings_disabled_until = time.time() + EMBEDDING_RETRY_AFTER_SECONDS


def embedding_runtime_status() -> dict:
    if not _has_openai_key():
        return {"configured": False, "available": False, "reason": "missing_api_key"}
    if time.time() < _embeddings_disabled_until:
        return {
            "configured": True,
            "available": False,
            "reason": _embeddings_last_error or "temporarily_unavailable",
            "retry_after_seconds": max(0, int(_embeddings_disabled_until - time.time())),
        }
    return {
        "configured": True,
        "available": True,
        "reason": None,
        "embedding_model": _clean_model_name(os.getenv("OPENAI_EMBEDDING_MODEL"), "text-embedding-3-small"),
    }


@dataclass
class BotKnowledgeBase:
    documents: List[Document] = field(default_factory=list)
    vector_store: object | None = None
    embeddings_enabled: bool = False
    document_frequencies: Counter = field(default_factory=Counter)
    document_vectors: List[dict[str, float]] = field(default_factory=list)


_stores: Dict[str, BotKnowledgeBase] = {}
EMBEDDING_RETRY_AFTER_SECONDS = 300
_embeddings_disabled_until = 0.0
_embeddings_last_error = ""

STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does", "for",
    "from", "how", "i", "in", "is", "it", "me", "of", "on", "or", "please",
    "tell", "that", "the", "their", "there", "this", "to", "what", "when",
    "where", "who", "why", "with", "you", "your",
}


def _get_store(bot_id: str) -> BotKnowledgeBase:
    if bot_id not in _stores:
        _stores[bot_id] = BotKnowledgeBase()
    return _stores[bot_id]


def _split_documents(documents: List[Document]) -> List[Document]:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=int(os.getenv("RAG_CHUNK_SIZE", "900")),
        chunk_overlap=int(os.getenv("RAG_CHUNK_OVERLAP", "150")),
        separators=["\n\n", "\n", ". ", "? ", "! ", "; ", ", ", " ", ""],
    )
    chunks = splitter.split_documents(documents)
    for index, chunk in enumerate(chunks):
        chunk.metadata = {
            **chunk.metadata,
            "chunk_index": index,
            "source": chunk.metadata.get("source", "knowledge base"),
        }
    return chunks


def _tokenize(text: str) -> List[str]:
    return [
        token
        for token in re.findall(r"[a-zA-Z0-9]{2,}", text.lower())
        if token not in STOP_WORDS
    ]


def _keyword_score(query: str, content: str) -> int:
    query_terms = Counter(_tokenize(query))
    if not query_terms:
        return 0
    content_terms = Counter(_tokenize(content))
    return sum(min(content_terms[word], count) for word, count in query_terms.items())


def _document_vector(tokens: List[str], document_frequencies: Counter, document_count: int) -> dict[str, float]:
    term_counts = Counter(tokens)
    if not term_counts or document_count == 0:
        return {}

    vector: dict[str, float] = {}
    max_count = max(term_counts.values())
    for term, count in term_counts.items():
        tf = 0.5 + 0.5 * (count / max_count)
        idf = math.log((1 + document_count) / (1 + document_frequencies[term])) + 1
        vector[term] = tf * idf

    magnitude = math.sqrt(sum(weight * weight for weight in vector.values()))
    if magnitude:
        vector = {term: weight / magnitude for term, weight in vector.items()}
    return vector


def _rebuild_local_vectors(store: BotKnowledgeBase) -> None:
    tokenized_documents = [_tokenize(doc.page_content) for doc in store.documents]
    store.document_frequencies = Counter()
    for tokens in tokenized_documents:
        store.document_frequencies.update(set(tokens))

    document_count = len(tokenized_documents)
    store.document_vectors = [
        _document_vector(tokens, store.document_frequencies, document_count)
        for tokens in tokenized_documents
    ]


def _cosine_score(query_vector: dict[str, float], document_vector: dict[str, float]) -> float:
    if not query_vector or not document_vector:
        return 0.0
    if len(query_vector) > len(document_vector):
        query_vector, document_vector = document_vector, query_vector
    return sum(weight * document_vector.get(term, 0.0) for term, weight in query_vector.items())


def _dedupe_documents(documents: Iterable[Document]) -> List[Document]:
    seen: set[tuple[str, str]] = set()
    unique: List[Document] = []
    for doc in documents:
        key = (doc.metadata.get("source", ""), doc.page_content[:300])
        if key in seen:
            continue
        seen.add(key)
        unique.append(doc)
    return unique


def _build_embeddings() -> OpenAIEmbeddings:
    return OpenAIEmbeddings(
        model=_clean_model_name(os.getenv("OPENAI_EMBEDDING_MODEL"), "text-embedding-3-small"),
    )


def add_documents(bot_id: str, documents: List[Document]) -> int:
    chunks = _split_documents(documents)
    store = _get_store(bot_id)
    store.documents.extend(chunks)
    _rebuild_local_vectors(store)

    if embedding_runtime_status()["available"] and FAISS is not None and chunks:
        try:
            embeddings = _build_embeddings()
            if store.vector_store is None:
                store.vector_store = FAISS.from_documents(chunks, embeddings)
            else:
                store.vector_store.add_documents(chunks)
            store.embeddings_enabled = True
        except Exception as error:
            _remember_embedding_error(error)
            store.embeddings_enabled = False

    return len(chunks)


def query_vector_store(query: str, bot_id: str = "default", k: int = 5) -> List[Document]:
    store = _get_store(bot_id)
    if store.vector_store is not None:
        try:
            docs = store.vector_store.max_marginal_relevance_search(
                query,
                k=k,
                fetch_k=max(k * 4, 12),
                lambda_mult=0.55,
            )
            return _dedupe_documents(docs)[:k]
        except Exception:
            try:
                docs = store.vector_store.similarity_search(query, k=k)
                return _dedupe_documents(docs)[:k]
            except Exception:
                pass

    if not store.document_vectors and store.documents:
        _rebuild_local_vectors(store)

    query_tokens = _tokenize(query)
    query_vector = _document_vector(query_tokens, store.document_frequencies, len(store.documents))
    scored: list[tuple[float, Document]] = []
    for doc, vector in zip(store.documents, store.document_vectors):
        semantic_score = _cosine_score(query_vector, vector)
        lexical_score = min(_keyword_score(query, doc.page_content) / max(len(set(query_tokens)), 1), 1.0)
        score = semantic_score + (0.25 * lexical_score)
        if len(set(query_tokens)) <= 2:
            chunk_index = int(doc.metadata.get("chunk_index", 99) or 99)
            score += 0.12 / (chunk_index + 1)
            score -= min(doc.page_content.count("?") * 0.02, 0.08)
        if score > 0:
            scored.append((score, doc))

    scored.sort(key=lambda item: item[0], reverse=True)
    docs: List[Document] = []
    for score, doc in scored[:k]:
        docs.append(
            Document(
                page_content=doc.page_content,
                metadata={**doc.metadata, "relevance_score": round(score, 4)},
            )
        )
    return _dedupe_documents(docs)[:k]


def ingest_file(file_path: str, bot_id: str = "default") -> dict:
    with open(file_path, "r", encoding="utf-8", errors="ignore") as file:
        content = file.read().strip()

    if not content:
        return {"message": "No readable text found", "chunks": 0}

    document = Document(
        page_content=content,
        metadata={"source": file_path, "type": "file"},
    )
    chunks = add_documents(bot_id, [document])
    return {"message": "File ingested successfully", "chunks": chunks}


def ingest_text(title: str, content: str, bot_id: str = "default") -> dict:
    text = f"{title}\n\n{content}".strip()
    if not text:
        return {"message": "No text provided", "chunks": 0}

    document = Document(
        page_content=text,
        metadata={"source": title, "type": "text"},
    )
    chunks = add_documents(bot_id, [document])
    return {"message": "Text ingested successfully", "chunks": chunks}
