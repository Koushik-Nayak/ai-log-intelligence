
from pydantic import BaseModel, Field, field_validator, ConfigDict


class EmbeddingRequest(BaseModel):

    text: str = Field(
        min_length=1,
        max_length=10000
    )

    @field_validator("text")
    @classmethod
    def validate_text(cls, value: str) -> str:

        value = value.strip()

        if not value:
            raise ValueError("Text must not be empty")

        return value


class EmbeddingResponse(BaseModel):

    model_config = ConfigDict(protected_namespaces=())

    model_name: str

    dimensions: int

    embedding: list[float] = Field(
        min_length=384,
        max_length=384
    )
