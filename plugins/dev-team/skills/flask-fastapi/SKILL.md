---
name: flask-fastapi
description: Flask and FastAPI conventions, structure and commands for lightweight APIs, microservices and model-serving backends. Use when the project stack is Flask or FastAPI.
---

# Flask / FastAPI

Choose: **FastAPI** for typed async APIs with auto docs (preferred for new APIs); **Flask** for small services or when the project already uses it.

## Structure
```
app/
  __init__.py (app factory)  config.py
  api/ (routers or blueprints)  models/  schemas/  services/  db/
tests/
pyproject.toml  .env.example
```

## Conventions
- Application factory pattern; config from environment variables.
- FastAPI: Pydantic models for every request/response; dependency injection for DB session and auth; async only where the driver is async.
- Flask: Blueprints, Marshmallow or Pydantic for validation, Flask-SQLAlchemy + Alembic (Flask-Migrate).
- DB: SQLAlchemy + Alembic migrations; one session per request; parameterised queries only.
- Auth: OAuth2/JWT bearer; hash passwords with argon2/bcrypt; rate-limit auth endpoints.
- Consistent error responses; proper HTTP status codes; request IDs in logs; no secrets or PII in logs.
- Keep the OpenAPI schema accurate; it IS the contract (see api-contract-design).

## Pitfalls
- Custom error handlers drop framework headers: re-add `Allow` on 405 responses.
- Parse client numbers defensively: check length/format before `int()` (huge digit strings raise ValueError on newer Python and can become a 500) and return 400.
- Log unexpected exceptions with `logger.exception` server-side; return a generic JSON error to the client.
- Don't sort or scan the whole store per request when insertion order already gives the needed order.
- Build `Location` and other URLs with `url_for`, not hard-coded paths.
- On Windows, `python -m venv` may fail on Microsoft Store Python (ensurepip error); see the project CLAUDE.md for the workaround.

## Commands
- Run: FastAPI `uvicorn app.main:app --reload`; Flask `flask --app app run --debug`
- Migrations: `alembic revision --autogenerate -m "msg"` then `alembic upgrade head`
- Tests: `pytest` (httpx TestClient / Flask test client)
- Lint/format/types: `ruff check .`, `ruff format .`, `mypy .`
- Production: gunicorn (Flask) or uvicorn workers behind a reverse proxy; never the dev server.
