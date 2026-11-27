import os
import json
import time

import httpx


GROQ_API_URL = (
    "https://api.groq.com/openai/v1/chat/completions"
)

MODEL_NAME = "openai/gpt-oss-20b"

TOTAL_TIMEOUT_SECONDS = 24.0


INVESTIGATION_SCHEMA = {
    "type": "object",
    "properties": {
        "possible_cause": {
            "type": "string"
        },
        "recommendations": {
            "type": "array",
            "items": {
                "type": "string"
            }
        },
        "evidence_ids": {
            "type": "array",
            "items": {
                "type": "string"
            }
        }
    },
    "required": [
        "possible_cause",
        "recommendations",
        "evidence_ids"
    ],
    "additionalProperties": False
}


class JsonValidationError(RuntimeError):
    pass


def validate_completion(content: str) -> str:

    if not isinstance(content, str) or not content.strip():
        raise JsonValidationError(
            "LLM returned an empty response"
        )

    try:
        data = json.loads(content)

    except (ValueError, TypeError):
        raise JsonValidationError(
            "LLM returned invalid JSON"
        ) from None

    if not isinstance(data, dict):
        raise JsonValidationError(
            "LLM response must be a JSON object"
        )

    required_fields = {
        "possible_cause",
        "recommendations",
        "evidence_ids"
    }

    if set(data.keys()) != required_fields:
        raise JsonValidationError(
            "LLM response contains invalid or missing fields"
        )

    possible_cause = data["possible_cause"]
    recommendations = data["recommendations"]
    evidence_ids = data["evidence_ids"]

    if (
        not isinstance(possible_cause, str)
        or not possible_cause.strip()
        or len(possible_cause.strip()) > 3000
    ):
        raise JsonValidationError(
            "Invalid possible cause"
        )

    if (
        not isinstance(recommendations, list)
        or not 1 <= len(recommendations) <= 8
        or not all(
            isinstance(item, str) and item.strip()
            for item in recommendations
        )
    ):
        raise JsonValidationError(
            "Invalid recommendations"
        )

    if (
        not isinstance(evidence_ids, list)
        or not 1 <= len(evidence_ids) <= 15
        or not all(
            isinstance(item, str) and item.strip()
            for item in evidence_ids
        )
    ):
        raise JsonValidationError(
            "Invalid evidence IDs"
        )

    return json.dumps(data, ensure_ascii=False)


def request_completion(
    messages: list[dict],
    api_key: str,
    strict_schema: bool,
    timeout: float
) -> str:

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }

    if strict_schema:

        response_format = {
            "type": "json_schema",
            "json_schema": {
                "name": "incident_investigation",
                "strict": True,
                "schema": INVESTIGATION_SCHEMA
            }
        }

        request_messages = messages

    else:

        response_format = {
            "type": "json_object"
        }

        request_messages = [
            *messages,
            {
                "role": "user",
                "content": (
                    "Return exactly one valid JSON object. "
                    "Do not include markdown or extra text. "
                    "Use exactly these three fields: "
                    "possible_cause as a non-empty string, "
                    "recommendations as an array of "
                    "1 to 8 non-empty strings, "
                    "and evidence_ids as an array of "
                    "1 to 15 valid evidence ID strings. "
                    "Use only evidence IDs supplied in "
                    "the original investigation context. "
                    "Do not invent evidence or add fields."
                )
            }
        ]

    payload = {
        "model": MODEL_NAME,
        "messages": request_messages,
        "temperature": 0.1,
        "reasoning_effort": "low",
        "max_completion_tokens": 2000,
        "response_format": response_format
    }

    request_started = time.monotonic()

    print(
        f"Groq request timeout: {timeout:.2f}s",
        flush=True
    )

    try:

        response = httpx.post(
            GROQ_API_URL,
            headers=headers,
            json=payload,
            timeout=timeout
        )

    except httpx.TimeoutException:

        print(
            "Groq diagnostic: Request timed out",
            flush=True
        )

        raise RuntimeError(
            "Groq API request timed out"
        ) from None

    except httpx.RequestError:

        print(
            "Groq diagnostic: Network connection failure",
            flush=True
        )

        raise RuntimeError(
            "Unable to connect to Groq API"
        ) from None

    elapsed = time.monotonic() - request_started

    print(
        f"Groq HTTP status: {response.status_code}",
        flush=True
    )

    print(
        f"Groq response time: {elapsed:.2f}s",
        flush=True
    )

    if response.status_code == 429:

        raise RuntimeError(
            "Groq API rate limit reached"
        )

    if response.status_code != 200:

        error_type = None
        error_code = None

        try:

            error_details = response.json().get(
                "error", {}
            )

            error_type = error_details.get("type")
            error_code = error_details.get("code")

        except (ValueError, AttributeError):

            print(
                "Unable to read Groq error details",
                flush=True
            )

        print("Groq error type:", error_type, flush=True)
        print("Groq error code:", error_code, flush=True)

        if (
            response.status_code == 400
            and error_code == "json_validate_failed"
        ):
            raise JsonValidationError(
                "Groq structured JSON validation failed"
            )

        raise RuntimeError(
            f"Groq API returned HTTP {response.status_code}"
        )

    try:

        result = response.json()
        choice = result["choices"][0]

        finish_reason = choice.get("finish_reason")

        print(
            "Groq finish reason:",
            finish_reason,
            flush=True
        )

        if finish_reason != "stop":

            raise JsonValidationError(
                "LLM response was incomplete"
            )

        content = choice["message"]["content"]

    except (
        ValueError,
        KeyError,
        IndexError,
        TypeError,
        AttributeError
    ):

        raise JsonValidationError(
            "Invalid Groq response structure"
        ) from None

    print(
        "Groq content length:",
        len(content) if isinstance(content, str) else 0,
        flush=True
    )

    validated_content = validate_completion(content)

    print(
        "Groq response JSON validation passed",
        flush=True
    )

    return validated_content


def generate_completion(messages: list[dict]) -> str:

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:

        print(
            "Groq diagnostic: API key missing",
            flush=True
        )

        raise RuntimeError(
            "Groq API key is not configured"
        )

    started_at = time.monotonic()

    try:

        print(
            "Groq attempt 1: Strict JSON schema",
            flush=True
        )

        result = request_completion(
            messages=messages,
            api_key=api_key,
            strict_schema=True,
            timeout=12.0
        )

        print(
            "Groq strict JSON generation successful",
            flush=True
        )

        return result

    except JsonValidationError as error:

        print(
            "Groq attempt 1 validation failure:",
            str(error),
            flush=True
        )

        print(
            "Trying JSON object mode.",
            flush=True
        )

    except RuntimeError as error:

        print(
            "Groq attempt 1 failed:",
            str(error),
            flush=True
        )

        raise

    elapsed = time.monotonic() - started_at

    remaining = TOTAL_TIMEOUT_SECONDS - elapsed

    if remaining < 2.0:

        print(
            "Groq diagnostic: Retry time exhausted",
            flush=True
        )

        raise RuntimeError(
            "Insufficient time for Groq retry"
        )

    print(
        "Groq attempt 2: JSON object mode",
        flush=True
    )

    try:

        result = request_completion(
            messages=messages,
            api_key=api_key,
            strict_schema=False,
            timeout=min(remaining, 12.0)
        )

        print(
            "Groq JSON object generation successful",
            flush=True
        )

        return result

    except RuntimeError as error:

        print(
            "Groq attempt 2 failed:",
            str(error),
            flush=True
        )

        raise