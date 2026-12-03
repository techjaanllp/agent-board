---
name: django
description: Django / Django REST Framework conventions, structure and commands for full web apps and APIs with database, auth and admin. Use when the project stack is Django.
---

# Django (+ DRF)

## Structure
```
config/            # settings (base/dev/prod), urls, wsgi/asgi
apps/<name>/       # models, serializers, views/viewsets, urls, services.py, tests/
manage.py  requirements*.txt (or pyproject.toml)  .env.example
```

## Conventions
- One Django app per domain concept. Business logic in `services.py`, not in views or serializers.
- Settings from environment variables (django-environ); never commit secrets; separate dev/prod settings; `DEBUG=False` in prod.
- Custom user model from day one (`AUTH_USER_MODEL`).
- DRF: ViewSets + routers, explicit serializers, explicit permission classes (default deny), pagination, consistent error format.
- ORM: use `select_related`/`prefetch_related` to avoid N+1; add indexes for filtered columns; use transactions for multi-step writes.
- Migrations: commit them; never edit applied ones; make them reversible; review data migrations carefully.
- Auth for mobile/desktop clients: JWT (simplejwt) or token auth over HTTPS; CORS limited to known origins.

## Commands
- `python -m venv .venv` then install requirements
- `python manage.py makemigrations --check`  ·  `python manage.py migrate`
- `python manage.py runserver`  ·  `python manage.py check --deploy`
- Tests: `pytest` (pytest-django) or `python manage.py test`
- Lint/format: `ruff check .` and `ruff format .`

## Pitfalls
- Don't trust request data; validate in serializers. Don't expose internal IDs/fields by accident.
- Run only against local/dev databases when developing; never migrate production from an agent.
