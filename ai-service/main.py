
import logging
import re

from fastapi import FastAPI, HTTPException

from anomaly_detection.schemas import AnomalyDetectionRequest
from anomaly_detection.predict import predict_anomaly

from embeddings.embedding_model import (
    generate_embedding,
    MODEL_NAME,
    EMBEDDING_DIMENSION
)

from embeddings.schemas import (
    EmbeddingRequest,
    EmbeddingResponse
)

from investigation.schemas import (
    InvestigationRequest,
    InvestigationResponse
)

from investigation.investigator import investigate_incident


logger = logging.getLogger("uvicorn.error")


app = FastAPI(
    title="AI Log Intelligence Service",
    description="AI-powered anomaly detection and incident investigation service",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "AI Log Intelligence Service is running",
        "version": "1.0.0"
    }


@app.get("/health")
def health_check():
    return {
        "status": "UP",
        "service": "ai-log-intelligence"
    }


@app.post("/internal/ai/anomaly-detection")
def detect_anomaly(request: AnomalyDetectionRequest):

    try:
        result = predict_anomaly(
            total_logs=request.total_logs,
            error_count=request.error_count,
            warning_count=request.warning_count
        )

        return result

    except FileNotFoundError:
        raise HTTPException(
            status_code=503,
            detail="Trained anomaly detection model is unavailable"
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@app.post(
    "/internal/ai/embeddings",
    response_model=EmbeddingResponse
)
def create_embedding(request: EmbeddingRequest):

    embedding = generate_embedding(request.text)

    return EmbeddingResponse(
        model_name=MODEL_NAME,
        dimensions=EMBEDDING_DIMENSION,
        embedding=embedding
    )


@app.post(
    "/internal/ai/investigate",
    response_model=InvestigationResponse
)
def investigate(request: InvestigationRequest):

    try:
        return investigate_incident(request)

    except ValueError:

        logger.warning("Invalid investigation evidence")

        raise HTTPException(
            status_code=400,
            detail="Invalid or unapproved investigation evidence"
        )

    except RuntimeError as error:

        safe_messages = {
            "Groq API key is not configured",
            "Groq API rate limit reached",
            "LLM response was incomplete",
            "LLM returned an empty response",
            "Groq API request timed out",
            "Unable to connect to Groq API"
        }

        message = str(error)

        if (
            message in safe_messages
            or re.fullmatch(
                r"Groq API returned HTTP \d{3}",
                message
            )
        ):
            logger.error("LLM investigation failed: %s", message)
        else:
            logger.error(
                "LLM investigation failed: response processing error"
            )

        raise HTTPException(
            status_code=503,
            detail="LLM investigation service unavailable"
        )

    except Exception as error:

        logger.error(
            "Unexpected investigation error: %s",
            type(error).__name__
        )

        raise HTTPException(
            status_code=502,
            detail="Unable to generate investigation report"
        )
