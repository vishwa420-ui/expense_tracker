# Expense Tracker Backend

FastAPI + SQLAlchemy + SQLite backend. Backend only; no frontend included.

## Setup (Windows)

```powershell
py -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
copy .env.example .env
```

Generate a strong secret and replace `SECRET_KEY` in `.env`:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Run from the project root:

```powershell
python -m uvicorn app.main:app --reload
```

Open:
- Swagger: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc
- Health: http://127.0.0.1:8000/health

SQLite database `expense_tracker.db` is created automatically in the project root.

## First API test

1. `POST /auth/register`
```json
{
  "name": "Vishwa",
  "email": "vishwa@example.com",
  "password": "StrongPassword123"
}
```
2. `POST /auth/login` using the same email/password.
3. Copy `access_token`; click **Authorize** in Swagger and enter the token (HTTP Bearer scheme).
4. `GET /categories/` to retrieve the user's default categories.
5. Create a transaction with a category ID returned above:
```json
{
  "category_id": 1,
  "amount": "250.00",
  "type": "expense",
  "description": "Lunch",
  "date": "2026-12-11"
}
```
6. Try `GET /dashboard/summary?month=12&year=2026`.

## API overview

- Authentication: `/auth/register`, `/auth/login`, `/auth/me`
- Categories: CRUD under `/categories/`
- Transactions: CRUD under `/transactions/`; supports pagination, type and date filters
- Budgets: CRUD under `/budgets/`; monthly category budgets
- Dashboard: `/dashboard/summary`, `/dashboard/recent-transactions`
- Analytics: `/analytics/category-breakdown`, `/analytics/monthly-trend`, `/analytics/summary`

All financial records are scoped to the authenticated user. Amounts use `Decimal` / SQL `NUMERIC` rather than Python floating-point values.

## Notes

- This is a development starter, not a production-audited financial system.
- `Base.metadata.create_all()` creates missing tables but does not migrate existing tables. Use Alembic before evolving a deployed schema.
- Use HTTPS, secure secret management, rate limiting, backups, tests, and monitoring before production.
- SQLite is suitable for local development and modest single-instance use. Consider PostgreSQL for concurrent production workloads.
