#!/bin/bash

# =============================================================================
#
# Docker Compose Runner Script
#
# Description: This script starts the Docker Compose services with advanced
#              logging. It is designed for Unix-like systems (Linux, macOS).
#
# Features:
#   - Creates a 'logs' directory if it doesn't exist.
#   - Generates a unique, timestamped log file for each run.
#   - Streams live output to both the console and the log file.
#   - Captures both standard output and standard error.
#   - Checks the exit code of docker-compose and reports success or failure.
#
# =============================================================================

# --- Configuration ---
LOG_DIR="logs"
LOG_PREFIX="f1-companion-backend"
TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
LOG_FILE="${LOG_DIR}/${LOG_PREFIX}-${TIMESTAMP}.log"

# --- Pre-run Checks ---

# 1. Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ ERROR: Docker does not seem to be running. Please start Docker and try again."
    exit 1
fi

# 2. Check if docker-compose is installed
if ! command -v docker compose &> /dev/null; then
    echo "❌ ERROR: 'docker compose' command not found. Please ensure it is installed and in your PATH."
    exit 1
fi


# --- Script Execution ---

# Create the log directory if it doesn't exist
mkdir -p "$LOG_DIR"
echo "✅ Log directory ensured at '$LOG_DIR'"

echo "🚀 Starting Docker Compose..."
echo "📄 Live logs will be streamed to the console and saved to: ${LOG_FILE}"
echo "----------------------------------------------------------------------"

# Execute docker-compose, piping all output (stdout and stderr) to tee.
# 'tee' writes the output to the specified log file and also to stdout.
# The 'pipefail' option ensures that the script will exit with a non-zero status
# if any command in the pipe fails (in this case, docker-compose).
set -o pipefail
docker compose up --build 2>&1 | tee "${LOG_FILE}"

# Check the exit code of the piped command
EXIT_CODE=${PIPESTATUS[0]}

echo "----------------------------------------------------------------------"

# --- Post-run Summary ---
if [ ${EXIT_CODE} -eq 0 ]; then
    echo "✅ SUCCESS: Docker Compose finished successfully."
else
    echo "❌ ERROR: Docker Compose failed with exit code ${EXIT_CODE}."
    echo "🔍 Please check the logs for details: ${LOG_FILE}"
fi

docker compose down

exit ${EXIT_CODE}
