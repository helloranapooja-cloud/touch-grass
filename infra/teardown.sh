#!/usr/bin/env bash
# Teardown script to delete the Touch Grass Cloud Run service and avoid ongoing charges.
# Usage: ./infra/teardown.sh <PROJECT_ID> [REGION]
set -euo pipefail

PROJECT_ID="${1:-}"
REGION="${2:-asia-southeast1}"
SERVICE_NAME="touch-grass"

if [ -z "$PROJECT_ID" ]; then
  echo "Usage: ./infra/teardown.sh <PROJECT_ID> [REGION]"
  exit 1
fi

echo "Deleting Cloud Run service '${SERVICE_NAME}' in ${REGION} (project: ${PROJECT_ID})..."
gcloud run services delete "${SERVICE_NAME}" \
  --project="${PROJECT_ID}" \
  --region="${REGION}" \
  --quiet
echo "Done."
