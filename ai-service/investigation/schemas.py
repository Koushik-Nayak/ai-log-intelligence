
from typing import Literal
from pydantic import BaseModel, Field, ConfigDict


class EvidenceItem(BaseModel):

    evidence_id: str = Field(min_length=1, max_length=30)

    level: Literal["ERROR", "WARN", "INFO", "DEBUG"]

    message: str = Field(min_length=1, max_length=1000)

    source: Literal["INCIDENT_LOG", "HISTORICAL_LOG"]

    similarity: float | None = Field(
        default=None,
        ge=-1.0,
        le=1.0
    )


class InvestigationRequest(BaseModel):

    title: str = Field(min_length=1, max_length=200)

    severity: Literal["LOW", "MEDIUM", "HIGH", "CRITICAL"]

    total_incident_logs: int = Field(ge=1)

    evidence: list[EvidenceItem] = Field(
        min_length=1,
        max_length=15
    )


class InvestigationResponse(BaseModel):

    model_config = ConfigDict(protected_namespaces=())

    possible_cause: str = Field(
        min_length=1,
        max_length=3000
    )

    recommendations: list[str] = Field(
        min_length=1,
        max_length=8
    )

    evidence_ids: list[str] = Field(
        min_length=1,
        max_length=15
    )

    model_name: str
