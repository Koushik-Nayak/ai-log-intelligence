# AI-Powered Log Intelligence & Incident Detection Platform

An intelligent application monitoring platform that combines
event-driven log ingestion, machine learning, semantic search,
and retrieval-augmented generation (RAG) to help developers
detect anomalies and investigate application failures.

The platform transforms application logs into searchable
operational evidence, correlated incidents, and AI-assisted
investigation reports through a centralized web dashboard.

## Key Features

- Asynchronous log ingestion using Apache Kafka.
- Centralized log storage, filtering, and keyword search.
- Automated anomaly detection using Isolation Forest.
- Incident correlation and severity classification.
- Semantic log search using 384-dimensional vector embeddings.
- Retrieval-augmented incident investigation using an LLM.
- Local rule-based investigation and LLM failure fallback.
- Persistent investigation history and evidence tracking.
- JWT authentication and role-based access control.
- Monitored service registration and management.
- Banking application integration for demonstrating log collection.
- Responsive React monitoring dashboard.

## System Architecture

```mermaid
flowchart TD
    A[Demo Banking Application] -->|Secure REST API| B[Spring Boot Backend]
    B -->|Publish Events| C[Apache Kafka]
    C -->|Consume Events| D[Log Processing]
    D --> E[(PostgreSQL)]
    E --> F[Anomaly Detection Scheduler]
    F --> G[Python AI Service]
    G -->|Isolation Forest| F
    F --> H[Incident Correlation]
    H --> E
    E --> I[Embedding Scheduler]
    I --> G
    G -->|384-dimensional Embeddings| J[(pgvector)]
    B --> J
    B -->|Retrieved Evidence| G
    G -->|Sanitized Context| K[Groq LLM API]
    K --> G
    G -->|Investigation Report| B
    B --> E
    L[React Dashboard] <-->|REST API and JWT| B
```

The system separates application monitoring, event processing,
AI inference, persistence, and presentation into dedicated
components.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Axios, Recharts, Lucide |
| Backend | Java 17, Spring Boot, Spring Security |
| Messaging | Apache Kafka |
| Database | PostgreSQL, pgvector |
| AI Service | Python, FastAPI, Uvicorn |
| Machine Learning | Scikit-learn, Isolation Forest, NumPy |
| Embeddings | Sentence Transformers, all-MiniLM-L6-v2 |
| Generative AI | Groq API, openai/gpt-oss-20b |
| Authentication | JWT, BCrypt, Role-Based Access Control |
| Build Tools | Maven, npm |
| Version Control | Git, GitHub |

## Core Workflows

### 1. Event-Driven Log Ingestion

Applications submit structured logs through a secured REST API.
The backend publishes events to Kafka, and a consumer persists
them in PostgreSQL.

The ingestion pipeline includes event identifiers, duplicate
handling, retry processing, and dead-letter topic support.

### 2. Machine Learning Anomaly Detection

The anomaly detection engine analyzes completed one-minute
log windows using five numerical features:

- Total log count
- Error count
- Warning count
- Error rate
- Warning rate

An Isolation Forest model is trained using 2,000 synthetic
samples with 100 estimators and a contamination parameter
of 0.02.

Anomaly scores represent model output, not failure probabilities.

### 3. Incident Correlation

Abnormal log windows are evaluated to identify related
application failures.

The correlation engine groups relevant error and warning logs
by service, failure category, and time proximity.

Incidents support severity classification and lifecycle states:

- OPEN
- INVESTIGATING
- RESOLVED

### 4. Semantic Log Search

Log messages are converted into 384-dimensional embeddings
using the all-MiniLM-L6-v2 model.

Embeddings are stored in PostgreSQL using pgvector.
Cosine similarity enables retrieval of semantically related
logs beyond exact keyword matching.

Search supports service, log level, similarity threshold,
and result limit filters.

### 5. Retrieval-Augmented Investigation

The investigation pipeline combines incident-specific logs
with relevant historical evidence.

```mermaid
flowchart LR
    A[Selected Incident] --> B[Incident Evidence]
    A --> C[Historical Vector Search]
    B --> D[Context Assembly]
    C --> D
    D --> E[Context Sanitization]
    E --> F[Groq LLM]
    F --> G[Response Validation]
    G --> H[Evidence Mapping]
    H --> I[Investigation Report]
    I --> J[(Investigation History)]
```

The LLM generates an evidence-based explanation and selects
supporting evidence. Diagnostic recommendations are controlled
by the application.

A local rule-based investigation mode is also available.
Supported LLM generation failures fall back to local analysis.

AI-generated explanations are hypotheses and require human
verification.

## Security

- BCrypt password hashing.
- JWT-based authentication.
- ADMIN and USER authorization roles.
- Service-bound API key authentication for log ingestion.
- Environment-based credential configuration.
- Request validation and structured error handling.
- Allowlisted context sanitization before external LLM requests.
- Validation of LLM response structure and evidence identifiers.
- Read-only diagnostic recommendations.

Public registration assigns the USER role by default.

The application is intended for local development and
controlled demonstrations, not production deployment.

## Project Structure

```text
ai-log-intelligence/
├── backend/               Spring Boot REST API
├── ai-service/            ML, embeddings and LLM integration
│   ├── anomaly_detection/
│   ├── embeddings/
│   ├── investigation/
│   ├── tests/
│   └── requirements.txt
├── frontend/              React monitoring dashboard
├── demo-banking/          Banking application integration
├── database/              Database initialization scripts
├── docs/
│   └── screenshots/
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Java 17
- Maven
- Python 3.12
- Node.js and npm
- PostgreSQL 17
- pgvector
- Apache Kafka 4.4
- Groq API key for optional LLM investigation

Kafka binaries, local databases, generated ML models, and
installed dependencies are not included in the repository.

### 1. Database Setup

Install PostgreSQL and pgvector.

Using a PostgreSQL administration client, execute:

- database/01-create-databases.sql
- database/02-enable-pgvector.sql

The first script must be executed against the default postgres
database. The second must be executed against log_intelligence_db.

Spring Boot creates the JPA-managed tables on startup.

After the initial backend startup, execute the following
against log_intelligence_db:

- database/03-create-indexes.sql
- database/04-create-log-embeddings.sql

Restart the backend after completing database initialization.

These scripts are intended for a fresh installation.

### 2. Start Apache Kafka

Configure a local Kafka KRaft broker using the official
Kafka distribution.

The backend expects Kafka at localhost:9092.

Create the application topics:

```bash
bin/kafka-topics.sh --bootstrap-server localhost:9092 \
  --create --if-not-exists --topic logs.raw \
  --partitions 1 --replication-factor 1

bin/kafka-topics.sh --bootstrap-server localhost:9092 \
  --create --if-not-exists --topic logs.raw.DLT \
  --partitions 1 --replication-factor 1
```

### 3. Start the Python AI Service

```bash
cd ai-service

python3 -m venv .venv
source .venv/bin/activate

pip install -r requirements.txt

python -m anomaly_detection.generate_dataset
python -m anomaly_detection.train_model

python -m uvicorn main:app --port 8001
```

Set the GROQ_API_KEY environment variable before starting
the service if LLM investigation is required.

The embedding model may require an initial download.

### 4. Start the Spring Boot Backend

Configure the following environment variables in your terminal
or IDE run configuration:

| Variable | Description |
|---|---|
| DB_PASSWORD | PostgreSQL password |
| JWT_SECRET | Base64-encoded secret of at least 32 bytes |
| LOG_INGESTION_API_KEY | Secure ingestion API key |
| APP_INGESTION_SERVICE_ID | Registered monitored service UUID |

Generate a JWT secret using:

```bash
openssl rand -base64 32
```

Generate an ingestion API key using:

```bash
openssl rand -hex 32
```

Use a temporary valid UUID for the initial startup if a
monitored service has not yet been registered.

Start the backend:

```bash
cd backend
./mvnw spring-boot:run
```

The backend runs on port 8085.

### 5. Start the React Dashboard

```bash
cd frontend

cp .env.example .env
npm ci
npm run dev
```

The dashboard runs on port 5173.

Register a new user through the application.

To initialize the administrator, follow the instructions in
database/05-initialize-admin.sql using your registered email.

Log out and log in again after the role update.

### 6. Configure the Banking Integration

Register a monitored service through the administrator dashboard.

Set APP_INGESTION_SERVICE_ID in the backend environment to
the registered service UUID and restart the backend.

Copy the banking configuration template:

```bash
cd demo-banking

cp src/main/resources/application.properties.example \
   src/main/resources/application.properties
```

Configure DB_PASSWORD, LOG_INGESTION_API_KEY, and
LOG_INTELLIGENCE_SERVICE_ID.

The service UUID and ingestion API key must match the
monitoring backend configuration.

Build the banking frontend:

```bash
cd src/main/frontend
npm ci
npm run build
cd ../../..
```

Start the banking backend:

```bash
mvn spring-boot:run
```

The banking demo runs on port 8086 and uses its own database.

Use synthetic demonstration data only.

## Service Ports

| Service | Port |
|---|---:|
| React Dashboard | 5173 |
| Spring Boot Backend | 8085 |
| Python AI Service | 8001 |
| Demo Banking Application | 8086 |
| PostgreSQL | 5432 |
| Apache Kafka | 9092 |

## REST API Overview

All application endpoints use the /api/v1 prefix.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /auth/register | Register user |
| POST | /auth/login | Authenticate user |
| GET | /auth/me | Current user |
| GET | /dashboard/summary | Monitoring metrics |
| GET | /dashboard/log-trends | Log activity trends |
| POST | /logs | Ingest structured log |
| GET | /logs | List and filter logs |
| GET | /logs/search | Keyword search |
| GET | /logs/semantic-search | Semantic search |
| GET | /anomalies | List anomaly results |
| POST | /anomalies/analyze | Analyze log window |
| GET | /incidents | List incidents |
| PATCH | /incidents/{id}/status | Update incident status |
| GET | /incidents/{id}/logs | Retrieve incident logs |
| GET | /incidents/{id}/context | Retrieve investigation context |
| POST | /incidents/{id}/analyze | Generate investigation |
| GET | /incidents/{id}/analyses | Investigation history |
| GET | /services | List monitored services |
| POST | /services | Register monitored service |
| PUT | /services/{id} | Update monitored service |

Protected endpoints require authentication and the appropriate
authorization role.

## Application Screenshots

### Monitoring Dashboard

Centralized operational metrics, log activity, severity
distribution, and recent incidents.

![Monitoring Dashboard](docs/screenshots/01-dashboard.png)

### Semantic Log Search

Natural language search with service, severity, and
similarity-based filtering.

![Semantic Search](docs/screenshots/02-semantic-search.png)

#### Search Results

![Semantic Search Results](docs/screenshots/03-semantic-results.png)

### AI-Powered Incident Investigation

Incident context assembly and historical evidence retrieval.

![Investigation Context](docs/screenshots/04-ai-investigation.png)

#### LLM-Generated Investigation Report

Evidence-based explanations and diagnostic recommendations.

![AI Investigation Report](docs/screenshots/05-investigation-report.png)

#### Supporting Evidence

Direct incident logs, historical evidence, and investigation history.

![Investigation Evidence](docs/screenshots/06-investigation-evidence.png)

## Testing

The project includes Python unit tests for investigation
validation, sanitization, evidence mapping, and controlled
recommendations.

Run the investigation tests:

```bash
cd ai-service
source .venv/bin/activate
python -m unittest discover -s tests \
  -p "test_investigation.py" -v
```

Build the React frontend:

```bash
cd frontend
npm run build
```

Development verification has included authentication, log
ingestion, Kafka processing, anomaly detection, incident
correlation, semantic retrieval, and LLM investigation.

## Known Limitations

- The anomaly model is trained on synthetic data rather than
  production monitoring datasets.
- Incident correlation uses predefined heuristics.
- Semantic search currently uses exact cosine similarity.
- LLM explanations may contain incorrect or unsupported hypotheses.
- External LLM availability and rate limits depend on the provider.
- Context sanitization is designed for approved demonstration logs.
- Database initialization includes manual SQL scripts.
- The system has not undergone production-scale load testing,
  comprehensive security auditing, or high-availability testing.
- Fresh installation on a separate environment has not yet
  been independently verified.

## Future Enhancements

- Automated database migrations.
- Containerized local development.
- OpenAPI documentation.
- Distributed tracing integration.
- Real-world anomaly detection evaluation.
- Advanced incident correlation.
- Alerting and notification integrations.
- CI/CD and automated integration testing.

## Project Status

Functional portfolio implementation demonstrating backend
engineering, event-driven architecture, machine learning,
vector search, and generative AI integration.

Built for educational and software engineering demonstration
purposes.
