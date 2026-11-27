from pydantic import BaseModel, Field, model_validator


class AnomalyDetectionRequest(BaseModel):

    total_logs: int = Field(gt=0, strict=True)

    error_count: int = Field(ge=0, strict=True)

    warning_count: int = Field(ge=0, strict=True)

    @model_validator(mode="after")
    def validate_log_counts(self):

        if self.error_count + self.warning_count > self.total_logs:
            raise ValueError(
                "Error and warning counts cannot exceed total logs"
            )

        return self