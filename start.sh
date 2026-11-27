#!/bin/bash

set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"

KAFKA_DIR="$ROOT/tools/kafka_2.13-4.4.0"
AI_DIR="$ROOT/ai-service"
FRONTEND_DIR="$ROOT/frontend"

PIDS=()

cleanup() {
    trap - EXIT INT TERM

    echo ""
    echo "Stopping project services..."

    for pid in "${PIDS[@]}"; do
        kill "$pid" 2>/dev/null || true
    done

    wait 2>/dev/null || true

    echo "Launcher services stopped."
}

check_port() {
    if lsof -nP -iTCP:"$1" -sTCP:LISTEN >/dev/null 2>&1; then
        echo "ERROR: Port $1 is already in use."
        exit 1
    fi
}

wait_for_port() {
    local port="$1"
    local name="$2"
    local pid="$3"

    for ((i=0; i<120; i++)); do
        if ! kill -0 "$pid" 2>/dev/null; then
            echo "ERROR: $name failed to start."
            exit 1
        fi

        if lsof -nP -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1; then
            echo "$name is ready."
            return 0
        fi

        sleep 1
    done

    echo "ERROR: $name startup timed out."
    exit 1
}

echo "======================================"
echo " AI LOG INTELLIGENCE - STARTUP"
echo "======================================"

check_port 9092
check_port 8001
check_port 5173

if [ ! -f "$AI_DIR/.env" ]; then
    echo "ERROR: AI environment file missing."
    exit 1
fi

set -a
source "$AI_DIR/.env"
set +a

if [ -z "${GROQ_API_KEY:-}" ]; then
    echo "ERROR: Groq API key missing."
    exit 1
fi

trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

echo ""
echo "[1/3] Starting Apache Kafka..."

(
    cd "$KAFKA_DIR"
    export KAFKA_HEAP_OPTS="-Xms256m -Xmx512m"
    exec bin/kafka-server-start.sh config/log-intelligence.properties
) &

PIDS+=("$!")
wait_for_port 9092 "Kafka" "$!"

echo ""
echo "[2/3] Starting Python AI Service..."

(
    cd "$AI_DIR"
    exec .venv/bin/python -m uvicorn main:app --port 8001
) &

PIDS+=("$!")
wait_for_port 8001 "Python AI Service" "$!"

echo ""
echo "[3/3] Starting React Dashboard..."

(
    cd "$FRONTEND_DIR"
    exec node node_modules/vite/bin/vite.js --port 5173 --strictPort
) &

PIDS+=("$!")
wait_for_port 5173 "React Dashboard" "$!"

echo ""
echo "======================================"
echo " ALL THREE SERVICES STARTED"
echo "======================================"
echo "Kafka:      localhost:9092"
echo "Python AI:  http://localhost:8001"
echo "Dashboard:  http://localhost:5173"
echo ""
echo "Now start both Java applications in STS."
echo "Press Ctrl+C to stop launcher services."
echo "======================================"

while true; do
    for pid in "${PIDS[@]}"; do
        if ! kill -0 "$pid" 2>/dev/null; then
            echo "A launcher service has stopped."
            exit 1
        fi
    done
    sleep 2
done