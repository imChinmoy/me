from __future__ import annotations

import logging
import sys

from fastembed import TextEmbedding
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, PointStruct, VectorParams

from askmybot.chunker import load_all_chunks
from askmybot.config import settings

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
logger = logging.getLogger(__name__)


def ingest() -> int:
    if not settings.qdrant_url or not settings.qdrant_api_key:
        logger.error("QDRANT_URL and QDRANT_API_KEY must be set in askmybot/.env before ingesting.")
        return 1

    chunks = load_all_chunks(settings.knowledge_dir)
    if not chunks:
        logger.error("No markdown knowledge chunks found in %s", settings.knowledge_dir)
        return 1

    logger.info("Loaded %d chunks from %s", len(chunks), settings.knowledge_dir)
    logger.info("Loading embedding model %s ...", settings.embedding_model)
    embedder = TextEmbedding(model_name=settings.embedding_model)
    vectors = list(embedder.embed([c.text for c in chunks]))

    dim = len(vectors[0])
    logger.info("Connecting to Qdrant collection '%s' (dim=%d) ...", settings.qdrant_collection, dim)
    client = QdrantClient(url=settings.qdrant_url, api_key=settings.qdrant_api_key, timeout=20)

    if not client.collection_exists(settings.qdrant_collection):
        client.create_collection(
            collection_name=settings.qdrant_collection,
            vectors_config=VectorParams(size=dim, distance=Distance.COSINE),
        )
        logger.info("Created collection '%s'", settings.qdrant_collection)

    points = [
        PointStruct(
            id=chunk.id,
            vector=vec.tolist(),
            payload={
                "label": chunk.label,
                "section": chunk.section,
                "source_file": chunk.source_file,
                "text": chunk.text,
            },
        )
        for chunk, vec in zip(chunks, vectors, strict=True)
    ]

    client.upsert(collection_name=settings.qdrant_collection, points=points, wait=True)
    info = client.get_collection(settings.qdrant_collection)
    logger.info(
        "Successfully upserted %d points into '%s' (total points=%s).",
        len(points),
        settings.qdrant_collection,
        info.points_count,
    )
    return 0


if __name__ == "__main__":
    sys.exit(ingest())
