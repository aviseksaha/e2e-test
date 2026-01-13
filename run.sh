#!/bin/sh

# Exit on any error
set -e

BASE_URL=https://dashboard.localtest.me/v2/

# Validate required environment variables
if [ "$RUN_E2E" != "true" ]; then
    echo 'RUN_E2E is not set to true. Skipping E2E tests...'
    exit 1
fi

echo 'Installing dependencies...'
npm install

echo "Waiting for app to be ready at $BASE_URL"
npx wait-on $BASE_URL

echo 'App is ready. Starting Cypress tests...'
npx cypress run --browser chrome
