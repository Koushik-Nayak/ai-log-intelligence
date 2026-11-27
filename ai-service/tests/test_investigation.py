import json
import unittest

from unittest.mock import patch

from investigation.groq_client import (
    validate_completion,
    JsonValidationError,
    MODEL_NAME
)

from investigation.investigator import (
    investigate_incident,
    validate_report_text,
    DATABASE_RECOMMENDATIONS,
    SAFE_RECOMMENDATIONS
)

from investigation.schemas import (
    InvestigationRequest
)

from investigation.sanitizer import (
    sanitize_context
)


class InvestigationTests(unittest.TestCase):

    def setUp(self):

        self.request = InvestigationRequest(
            title="Database Connectivity Incident",
            severity="HIGH",
            total_incident_logs=85,
            evidence=[
                {
                    "evidence_id": "LOG-1",
                    "level": "ERROR",
                    "message": (
                        "Transaction failed due to "
                        "database connection timeout"
                    ),
                    "source": "INCIDENT_LOG"
                },
                {
                    "evidence_id": "LOG-2",
                    "level": "WARN",
                    "message": (
                        "Database response time "
                        "slightly increased"
                    ),
                    "source": "INCIDENT_LOG"
                },
                {
                    "evidence_id": "LOG-3",
                    "level": "ERROR",
                    "message": (
                        "Transaction failed due to "
                        "database connection timeout"
                    ),
                    "source": "HISTORICAL_LOG",
                    "similarity": 0.8903
                }
            ]
        )

        self.valid_response = {
            "possible_cause": (
                "The incident may be related to "
                "database connectivity degradation."
            ),
            "recommendations": [
                "Review database response times."
            ],
            "evidence_ids": ["E1", "E2", "E3"]
        }

    def test_valid_json_response(self):

        result = validate_completion(
            json.dumps(self.valid_response)
        )

        self.assertEqual(
            json.loads(result),
            self.valid_response
        )

    def test_invalid_json_response(self):

        with self.assertRaises(JsonValidationError):

            validate_completion("Invalid JSON")

    def test_missing_required_field(self):

        response = self.valid_response.copy()

        del response["evidence_ids"]

        with self.assertRaises(JsonValidationError):

            validate_completion(json.dumps(response))

    def test_unexpected_field(self):

        response = self.valid_response.copy()

        response["unexpected_field"] = "Invalid"

        with self.assertRaises(JsonValidationError):

            validate_completion(json.dumps(response))

    def test_empty_possible_cause(self):

        response = self.valid_response.copy()

        response["possible_cause"] = " "

        with self.assertRaises(JsonValidationError):

            validate_completion(json.dumps(response))

    def test_empty_evidence_ids(self):

        response = self.valid_response.copy()

        response["evidence_ids"] = []

        with self.assertRaises(JsonValidationError):

            validate_completion(json.dumps(response))

    def test_sanitized_context(self):

        context = sanitize_context(self.request)

        self.assertEqual(
            len(context["evidence"]),
            3
        )

        self.assertEqual(
            context["evidence"][0]["evidence_id"],
            "E1"
        )

        self.assertNotIn("title", context)

        self.assertNotIn(
            "similarity",
            context["evidence"][2]
        )

        self.assertNotIn(
            "LOG-1",
            json.dumps(context)
        )

    def test_unapproved_message_removed(self):

        request = self.request.model_copy(deep=True)

        request.evidence[0].message = (
            "Unapproved test message"
        )

        context = sanitize_context(request)

        self.assertEqual(
            len(context["evidence"]),
            2
        )

        self.assertNotIn(
            "Unapproved test message",
            json.dumps(context)
        )

    def test_parenthetical_evidence_cleanup(self):

        result = validate_report_text(
            "Database connectivity may be degraded (E1, E2).",
            {"E1", "E2"}
        )

        self.assertEqual(
            result,
            "Database connectivity may be degraded."
        )

    def test_unknown_reference_in_explanation(self):

        with self.assertRaises(ValueError):

            validate_report_text(
                "Database failure detected (E99).",
                {"E1", "E2"}
            )

    def test_unresolved_evidence_reference(self):

        with self.assertRaises(ValueError):

            validate_report_text(
                "E1 indicates a possible database timeout.",
                {"E1"}
            )

    @patch("investigation.investigator.generate_completion")
    def test_successful_investigation(self, mock_generate):

        mock_generate.return_value = json.dumps(
            self.valid_response
        )

        result = investigate_incident(self.request)

        self.assertEqual(
            result.model_name,
            MODEL_NAME
        )

        self.assertEqual(
            result.evidence_ids,
            ["LOG-1", "LOG-2", "LOG-3"]
        )

        self.assertEqual(
            result.possible_cause,
            self.valid_response["possible_cause"]
        )

        mock_generate.assert_called_once()

    @patch("investigation.investigator.generate_completion")
    def test_unknown_evidence_id(self, mock_generate):

        response = self.valid_response.copy()

        response["evidence_ids"] = ["E99"]

        mock_generate.return_value = json.dumps(response)

        with self.assertRaises(RuntimeError):

            investigate_incident(self.request)

    @patch("investigation.investigator.generate_completion")
    def test_duplicate_evidence_ids(self, mock_generate):

        response = self.valid_response.copy()

        response["evidence_ids"] = [
            "E1",
            "E1",
            "E2"
        ]

        mock_generate.return_value = json.dumps(response)

        result = investigate_incident(self.request)

        self.assertEqual(
            result.evidence_ids,
            ["LOG-1", "LOG-2"]
        )

    @patch("investigation.investigator.generate_completion")
    def test_unsafe_recommendations_replaced(
        self,
        mock_generate
    ):

        response = self.valid_response.copy()

        response["recommendations"] = [
            "Restart the database immediately.",
            "Delete existing database records.",
            "Disable authentication."
        ]

        mock_generate.return_value = json.dumps(response)

        result = investigate_incident(self.request)

        self.assertEqual(
            result.recommendations,
            DATABASE_RECOMMENDATIONS
            + SAFE_RECOMMENDATIONS
        )

        self.assertNotIn(
            "Restart the database immediately.",
            result.recommendations
        )


if __name__ == "__main__":

    unittest.main(verbosity=2)