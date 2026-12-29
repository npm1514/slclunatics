#!/bin/sh
# Runs any command against the mock services, e.g. `npm run dev:mock`.
export MOCK_PORT=4010
export TICKET_TAILOR_API_URL="http://localhost:$MOCK_PORT" TICKET_TAILOR_API_KEY=mock
export MOCK_SMTP_PORT=4011
export MOCK_SMTP_URL="smtp://localhost:$MOCK_SMTP_PORT"
export GMAIL_USER=mock@example.com GMAIL_APP_PASSWORD=mock SIGNUP_EMAIL_TO=crew@example.com
node scripts/mock-services.mjs &
trap 'kill $!' EXIT INT TERM
"$@"
