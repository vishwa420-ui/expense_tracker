# Moneta — Expense Tracker Frontend

A responsive React + Vite frontend for the FastAPI + SQLite expense tracker. The
interface is built as a monthly statement: income, spending, savings and budgets
are read as one running ledger rather than a grid of dashboard cards.

## Features

- Monthly statement with net balance, savings rate, income, spending and daily spend
- Cash-flow area chart and ranked spending breakdown for the selected month
- Full ledger with search, income/spending filters and delete actions
- Monthly budgets with allocation, spent, remaining and over-limit states
- Yearly analytics with monthly trend bars and category mix
- Category management for income and spending categories
- Register, sign in, session restore via `GET /auth/me`, and sign out
- Month-by-month period navigation; saving an entry for another month follows it
- Partial-load banner when one API section fails, plus retry and manual refresh
- Keyboard-accessible dialogs, visible focus states and reduced-motion support

## Requirements

- Node.js 18 or newer
- The FastAPI backend running locally

## Run on Windows

1. Open PowerShell in this folder.
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Create the local environment file:
   ```powershell
   copy .env.example .env
   ```
4. Start the frontend:
   ```powershell
   npm run dev
   ```
5. Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

## Backend URL

The default API base URL is `http://127.0.0.1:8000`. Set `VITE_API_BASE_URL` in
`.env` if the backend runs elsewhere, then restart Vite.

## API used

Authentication:

- `POST /auth/register` — `{ name, email, password }`
- `POST /auth/login` — returns `{ access_token, token_type }`
- `GET /auth/me` — loads the signed-in profile

Data (all requests send `Authorization: Bearer <access_token>`):

- `GET /dashboard/summary?month=&year=`
- `GET /transactions/?limit=200`
- `POST /transactions/` — `{ description, amount, type, category_id, date }`
- `DELETE /transactions/{id}`
- `GET /categories/`
- `POST /categories/` — `{ name, type }`
- `DELETE /categories/{id}` — returns `400` when entries still use the category
- `GET /budgets/?month=&year=`
- `POST /budgets/` — `{ category_id, amount, month, year }`
- `DELETE /budgets/{id}`
- `GET /analytics/summary?year=`
- `GET /analytics/monthly-trend?year=`
- `GET /analytics/category-breakdown?month=&year=`

Response fields used by the UI:

- Dashboard: `total_income`, `total_expenses`, `balance`, `transaction_count`
- Transaction: `id`, `amount`, `type`, `category_id`, `description`, `date`
- Budget: `budget_id`, `category_id`, `category_name`, `budget_amount`, `spent`, `remaining`, `percentage_used`
- Monthly trend: `monthly_data["01".."12"]` with `income` and `expense`
- Category breakdown: `categories[].category` and `total_expense`
- Yearly totals: `total_income`, `total_expenses`, `net_balance`

The frontend does not change the database schema to match itself; update the
request payloads in `src/components/Modal.jsx` if the backend contract changes.

## CORS

The backend allows any `localhost` / `127.0.0.1` port in development through
`allow_origin_regex`, so `http://localhost:5173` and `http://127.0.0.1:5173` both
work. Restart FastAPI after changing CORS settings.

## Production build

```powershell
npm run build
npm run preview
```

Keep secrets and database credentials in the backend only; never place them in
the Vite environment file.
