
from functools import lru_cache

from sentence_transformers import SentenceTransformer


MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"
EMBEDDING_DIMENSION = 384


@lru_cache(maxsize=1)
def get_model():
    return SentenceTransformer(
        MODEL_NAME,
        device="cpu",
        local_files_only=True
    )


def generate_embedding(text: str) -> list[float]:

    if not isinstance(text, str) or not text.strip():
        raise ValueError("Text must not be empty")

    model = get_model()

    embedding = model.encode(
        text.strip(),
        normalize_embeddings=True,
        convert_to_numpy=True
    )

    if len(embedding) != EMBEDDING_DIMENSION:
        raise ValueError("Unexpected embedding dimension")

    return embedding.tolist()
