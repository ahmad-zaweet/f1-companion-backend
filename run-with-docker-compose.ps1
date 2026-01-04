# =============================================================================
#
# Docker Compose Runner Script (PowerShell)
#
# Description: This script starts the Docker Compose services with advanced
#              logging. It is designed for Windows systems with PowerShell.
#
# Features:
#   - Creates a 'logs' directory if it doesn't exist.
#   - Generates a unique, timestamped log file for each run.
#   - Streams live output to both the console and the log file.
#   - Captures all output streams (stdout, stderr, warnings, etc.).
#   - Checks the exit code of docker-compose and reports success or failure.
#
# Usage:
#   .\run.ps1
#
# Note:
#   If you encounter an error like "execution of scripts is disabled on this
#   system," you may need to change your PowerShell execution policy.
#   You can do this for the current process by running:
#   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
#
# =============================================================================

# --- Configuration ---
$LogDir = "logs"
$LogPrefix = "f1-companion-backend"
$Timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$LogFile = Join-Path -Path $LogDir -ChildPath "${LogPrefix}-${Timestamp}.log"

# --- Pre-run Checks ---

# 1. Check if Docker is running
try {
    docker info > $null
} catch {
    Write-Host "❌ ERROR: Docker does not seem to be running. Please start Docker and try again." -ForegroundColor Red
    exit 1
}

# 2. Check if docker-compose is installed
$dockerComposePath = Get-Command docker compose -ErrorAction SilentlyContinue
if (-not $dockerComposePath) {
    Write-Host "❌ ERROR: 'docker compose' command not found. Please ensure it is installed and in your PATH." -ForegroundColor Red
    exit 1
}


# --- Script Execution ---

# Create the log directory if it doesn't exist
if (-not (Test-Path -Path $LogDir)) {
    New-Item -ItemType Directory -Path $LogDir | Out-Null
    Write-Host "✅ Log directory ensured at '$LogDir'"
}

Write-Host "🚀 Starting Docker Compose..." -ForegroundColor Green
Write-Host "📄 Live logs will be streamed to the console and saved to: $LogFile"
Write-Host "----------------------------------------------------------------------"

# Execute docker-compose.
# The `*>&1` part merges all output streams (stdout, stderr, etc.) into the
# success stream. This stream is then piped to Tee-Object.
# `Tee-Object` sends the output to the specified log file AND passes it
# through to the console.
docker compose up --build *>&1 | Tee-Object -FilePath $LogFile -Append

# PowerShell's $? is true if the last command succeeded, false otherwise.
# For external executables, $LASTEXITCODE gives the specific exit code.
$ExitCode = $LASTEXITCODE

Write-Host "----------------------------------------------------------------------"

# --- Post-run Summary ---
if ($ExitCode -eq 0) {
    Write-Host "✅ SUCCESS: Docker Compose finished successfully." -ForegroundColor Green
} else {
    Write-Host "❌ ERROR: Docker Compose failed with exit code $ExitCode." -ForegroundColor Red
    Write-Host "🔍 Please check the logs for details: $LogFile" -ForegroundColor Yellow
}
docker compose down
exit $ExitCode
