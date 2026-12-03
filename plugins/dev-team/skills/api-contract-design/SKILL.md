---
name: api-contract-design
description: How to define and maintain API contracts (REST/OpenAPI) shared between backend and app clients. Use when designing or changing endpoints, or when a client builds against an API.
---

# API contract design

The contract is the single source of truth. It lives in `docs/api.md` or `openapi.yaml`, written BEFORE parallel client/backend work starts.

## Contents of each endpoint
- Method + path (nouns, plural: `/v1/orders/{id}`), auth requirement, request body/query schema, success response schema, error responses.

## Rules
- Version from day one (`/v1`). Additive changes only within a version; breaking changes need a new version.
- Consistent error shape: `{ "error": { "code": "string", "message": "string", "details": {} } }` with correct HTTP status.
- Pagination on every list (`limit`, `cursor` or `page`); filtering and sorting by query params.
- ISO-8601 UTC timestamps; IDs as strings; money as integer minor units + currency code.
- Idempotency keys for non-idempotent POSTs that must not repeat (payments, orders).
- Auth: bearer token; document scopes/roles per endpoint.
- Mobile/desktop clients must tolerate unknown response fields and handle offline/timeouts.

## Process
1. Architect drafts the contract. 2. Human approves. 3. Backend and clients build against it in parallel. 4. Any change updates the contract in the same change and is reported to the lead.
