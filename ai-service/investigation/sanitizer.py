
from investigation.schemas import InvestigationRequest


APPROVED_MESSAGES = frozenset({
    "Transaction failed due to database connection timeout",
    "Database connection pool approaching maximum capacity",
    "Database response time slightly increased",
    "Temporary transaction processing failure",
    "Banking API request failed",
    "Banking API request rejected",
    "Banking API request processed successfully",
    "Banking request processed successfully",
    "Payment gateway unavailable due to network connectivity failure"
})


def sanitize_context(request: InvestigationRequest) -> dict:

    safe_evidence = []

    for item in request.evidence:

        if item.message.strip() not in APPROVED_MESSAGES:
            continue

        safe_evidence.append({
            "evidence_id": f"E{len(safe_evidence) + 1}",
            "level": item.level,
            "message": item.message.strip(),
            "source": item.source
        })

    if not safe_evidence:
        raise ValueError(
            "No approved evidence available for external investigation"
        )

    return {
        "severity": request.severity,
        "total_incident_logs": request.total_incident_logs,
        "evidence": safe_evidence
    }
