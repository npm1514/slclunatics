#!/bin/sh
# Runs any command against the mock services, e.g. `npm run dev:mock`.
export MOCK_PORT=4010
export TICKET_TAILOR_API_URL="http://localhost:$MOCK_PORT" TICKET_TAILOR_API_KEY=mock
export RESEND_BASE_URL="http://localhost:$MOCK_PORT" RESEND_API_KEY=mock
export EMAIL_FROM="Mock <mock@example.com>" CONTRIBUTOR_EMAIL_TO=crew@example.com
node scripts/mock-services.mjs &
trap 'kill $!' EXIT INT TERM
"$@"
