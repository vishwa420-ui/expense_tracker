import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Menu,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";
import api from "./api";
import Auth from "./components/Auth";
import Modal from "./components/Modal";
import Sidebar from "./components/Sidebar";
import Analytics from "./pages/Analytics";
import Budgets from "./pages/Budgets";
import Categories from "./pages/Categories";
import Overview from "./pages/Overview";
import Transactions from "./pages/Transactions";
import {
  MONTHS_SHORT,
  TOKEN_KEY,
  USER_KEY,
  apiError,
  currentPeriod,
  monthName,
  num,
} from "./lib/format";

const EMPTY_DATA = {
  dashboard: null,
  transactions: [],
  categories: [],
  budgets: [],
  trend: [],
  breakdown: [],
  yearly: null,
};

const PAGE_COPY = {
  Overview: "A single statement for this month.",
  Transactions: "Search, review, and log every money movement.",
  Budgets: "Limits by category, reviewed every month.",
  Analytics: "How the year is trending.",
  Categories: "The labels behind your entries.",
};

const PRIMARY_ACTION = {
  Overview: { label: "Add transaction", type: "transaction" },
  Transactions: { label: "Add transaction", type: "transaction" },
  Budgets: { label: "Create budget", type: "budget" },
  Analytics: { label: "Add transaction", type: "transaction" },
  Categories: { label: "Add category", type: "category" },
};

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function readStoredUser() {
  try {
    const parsed = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    return parsed && parsed.id ? parsed : null;
  } catch {
    return null;
  }
}

function buildTrend(monthlyData) {
  const rows = MONTHS_SHORT.map((month) => ({ month, income: 0, expense: 0 }));
  if (!monthlyData || typeof monthlyData !== "object") return rows;
  Object.entries(monthlyData).forEach(([key, values]) => {
    const index = Number(key) - 1;
    if (index >= 0 && index < 12) {
      rows[index] = {
        month: MONTHS_SHORT[index],
        income: num(values?.income),
        expense: num(values?.expense),
      };
    }
  });
  return rows;
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(readStoredUser);
  const [page, setPage] = useState("Overview");
  const [period, setPeriod] = useState(currentPeriod);
  const [data, setData] = useState(EMPTY_DATA);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [modal, setModal] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const load = useCallback(
    async ({ quiet = false } = {}) => {
      if (!localStorage.getItem(TOKEN_KEY)) return;
      if (quiet) setRefreshing(true);
      else setLoading(true);
      setLoadError("");

      const { month, year } = period;
      const jobs = [
        ["dashboard", `/dashboard/summary?month=${month}&year=${year}`, "summary"],
        ["transactions", "/transactions/?limit=200", "transactions"],
        ["categories", "/categories/", "categories"],
        ["budgets", `/budgets/?month=${month}&year=${year}`, "budgets"],
        ["trendRaw", `/analytics/monthly-trend?year=${year}`, "monthly trend"],
        ["breakdownRaw", `/analytics/category-breakdown?month=${month}&year=${year}`, "category breakdown"],
        ["yearly", `/analytics/summary?year=${year}`, "yearly totals"],
      ];

      try {
        const results = await Promise.allSettled(jobs.map(([, url]) => api.get(url)));
        const values = {};
        const failed = [];
        results.forEach((result, index) => {
          const [key, , label] = jobs[index];
          if (result.status === "fulfilled") {
            values[key] = result.value.data;
          } else {
            values[key] = null;
            failed.push(label);
          }
        });

        const categories = Array.isArray(values.categories) ? values.categories : [];
        const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
        const transactions = (Array.isArray(values.transactions) ? values.transactions : []).map(
          (entry) => ({
            ...entry,
            categoryName: categoryNames.get(entry.category_id) || "Uncategorised",
          })
        );
        const breakdown = Array.isArray(values.breakdownRaw?.categories)
          ? values.breakdownRaw.categories.map((item) => ({
              category: item.category,
              amount: num(item.total_expense),
            }))
          : [];

        setData({
          dashboard: values.dashboard || null,
          transactions,
          categories,
          budgets: Array.isArray(values.budgets) ? values.budgets : [],
          trend: buildTrend(values.trendRaw?.monthly_data),
          breakdown,
          yearly: values.yearly || null,
        });

        if (failed.length) {
          setLoadError(
            failed.length === jobs.length
              ? "Could not reach the API. Check that FastAPI is running and VITE_API_BASE_URL is correct."
              : `Some sections could not load: ${failed.join(", ")}. The rest of your statement is current.`
          );
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [period]
  );

  useEffect(() => {
    if (token) load();
  }, [token, load]);

  useEffect(() => {
    if (!token) return;
    const stored = readStoredUser();
    if (stored) {
      setUser(stored);
      return;
    }
    let cancelled = false;
    api
      .get("/auth/me")
      .then(({ data: profile }) => {
        if (cancelled) return;
        setUser(profile);
        localStorage.setItem(USER_KEY, JSON.stringify(profile));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    const onUnauthorized = () => {
      setToken(null);
      setUser(null);
      setData(EMPTY_DATA);
    };
    window.addEventListener("moneta:unauthorized", onUnauthorized);
    return () => window.removeEventListener("moneta:unauthorized", onUnauthorized);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page, period.month, period.year]);

  const handleLogin = (accessToken) => {
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.removeItem(USER_KEY);
    setUser(null);
    setToken(accessToken);
    setPage("Overview");
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    setData(EMPTY_DATA);
    setPeriod(currentPeriod());
    setPage("Overview");
  };

  const now = currentPeriod();
  const atCurrentMonth = period.year === now.year && period.month === now.month;

  const shiftPeriod = (delta) => {
    const target = new Date(period.year, period.month - 1 + delta, 1);
    const next = { month: target.getMonth() + 1, year: target.getFullYear() };
    if (next.year < 2000) return;
    if (next.year > now.year || (next.year === now.year && next.month > now.month)) return;
    setPeriod(next);
  };

  const handleSaved = (message, targetPeriod) => {
    setModal(null);
    setToast({ tone: "success", message });
    if (
      targetPeriod &&
      (targetPeriod.month !== period.month || targetPeriod.year !== period.year)
    ) {
      setPeriod(targetPeriod);
    } else {
      load({ quiet: true });
    }
  };

  const askDelete = (kind, item) => setConfirm({ kind, item });

  const closeModal = useCallback(() => setModal(null), []);

  const deleteCopy = () => {
    if (!confirm) return "";
    if (confirm.kind === "transaction") return confirm.item.description || "this entry";
    if (confirm.kind === "budget") return `${confirm.item.category_name} budget`;
    return confirm.item.name;
  };

  const runDelete = async () => {
    if (!confirm) return;
    setConfirmBusy(true);
    const { kind, item } = confirm;
    const path =
      kind === "transaction"
        ? `/transactions/${item.id}`
        : kind === "budget"
          ? `/budgets/${item.budget_id}`
          : `/categories/${item.id}`;
    try {
      await api.delete(path);
      setToast({ tone: "success", message: `${deleteCopy()} deleted` });
      setConfirm(null);
      load({ quiet: true });
    } catch (error) {
      setToast({ tone: "error", message: apiError(error) });
    } finally {
      setConfirmBusy(false);
    }
  };

  if (!token) return <Auth onLogin={handleLogin} />;

  const action = PRIMARY_ACTION[page];

  return (
    <div className="shell">
      <Sidebar
        page={page}
        onNavigate={setPage}
        user={user}
        yearly={data.yearly}
        onLogout={logout}
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {mobileOpen ? (
        <button
          className="scrim"
          type="button"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <div className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu"
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <span className="breadcrumb">
              Moneta <i>/</i> <b>{page}</b>
            </span>
          </div>

          <div className="topbar-right">
            <div className="period">
              <button
                type="button"
                className="period-step"
                onClick={() => shiftPeriod(-1)}
                aria-label="Previous month"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="period-label">
                {monthName(period.month)} {period.year}
              </span>
              <button
                type="button"
                className="period-step"
                onClick={() => shiftPeriod(1)}
                disabled={atCurrentMonth}
                aria-label="Next month"
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <button
              type="button"
              className="icon-button"
              onClick={() => load({ quiet: true })}
              aria-label="Refresh data"
              title="Refresh"
            >
              <RefreshCw size={17} className={refreshing ? "spin" : ""} />
            </button>
          </div>
        </header>

        <main className="content">
          <div className="page-head">
            <div>
              <h1>{page}</h1>
              <p>{PAGE_COPY[page]}</p>
            </div>
            <button className="button primary" type="button" onClick={() => setModal(action.type)}>
              <Plus size={16} /> {action.label}
            </button>
          </div>

          {loadError ? (
            <div className="banner" role="alert">
              <AlertTriangle size={17} />
              <span>{loadError}</span>
              <button type="button" onClick={() => load()}>Retry</button>
            </div>
          ) : null}

          {loading ? (
            <div className="loading-line" role="status">
              <LoaderCircle className="spin" size={15} /> Loading your statement…
            </div>
          ) : null}

          {page === "Overview" ? (
            <Overview
              dashboard={data.dashboard}
              transactions={data.transactions}
              budgets={data.budgets}
              categories={data.categories}
              trend={data.trend}
              breakdown={data.breakdown}
              period={period}
              onAdd={() => setModal("transaction")}
              onNavigate={setPage}
            />
          ) : null}

          {page === "Transactions" ? (
            <Transactions
              items={data.transactions}
              categories={data.categories}
              onDelete={(entry) => askDelete("transaction", entry)}
              onAdd={() => setModal("transaction")}
            />
          ) : null}

          {page === "Budgets" ? (
            <Budgets
              items={data.budgets}
              categories={data.categories}
              period={period}
              onAdd={() => setModal("budget")}
              onDelete={(budget) => askDelete("budget", budget)}
            />
          ) : null}

          {page === "Analytics" ? (
            <Analytics
              yearly={data.yearly}
              trend={data.trend}
              breakdown={data.breakdown}
              categories={data.categories}
              period={period}
              onAdd={() => setModal("transaction")}
            />
          ) : null}

          {page === "Categories" ? (
            <Categories
              items={data.categories}
              onAdd={() => setModal("category")}
              onDelete={(category) => askDelete("category", category)}
            />
          ) : null}
        </main>

        <footer className="site-footer">
          <span>© {now.year} Moneta</span>
          <span>A personal ledger for clearer money habits.</span>
        </footer>
      </div>

      {modal ? (
        <Modal
          key={modal}
          type={modal}
          categories={data.categories}
          period={period}
          onClose={closeModal}
          onSaved={handleSaved}
        />
      ) : null}

      {confirm ? (
        <ConfirmDialog
          title={`Delete ${deleteCopy()}?`}
          busy={confirmBusy}
          onCancel={() => setConfirm(null)}
          onConfirm={runDelete}
        />
      ) : null}

      {toast ? (
        <div className={`toast${toast.tone === "error" ? " is-error" : ""}`} role="status">
          {toast.tone === "error" ? <AlertTriangle size={17} /> : <CheckCircle2 size={17} />}
          <p>{toast.message}</p>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss message">
            <X size={15} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

function ConfirmDialog({ title, busy, onCancel, onConfirm }) {
  const cancelRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    cancelRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !busy) {
        onCancel();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const nodes = [...dialogRef.current.querySelectorAll(FOCUSABLE)].filter(
        (node) => node.offsetParent !== null
      );
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [busy, onCancel]);

  return (
    <div
      className="overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
    >
      <div
        className="modal modal-narrow"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        ref={dialogRef}
      >
        <div className="modal-head">
          <div>
            <h2 className="modal-title" id="confirm-title">{title}</h2>
            <p className="modal-sub">This cannot be undone.</p>
          </div>
        </div>
        <div className="modal-actions">
          <button className="button ghost" type="button" onClick={onCancel} disabled={busy} ref={cancelRef}>
            Keep it
          </button>
          <button className="button danger" type="button" onClick={onConfirm} disabled={busy}>
            {busy ? <LoaderCircle className="spin" size={16} /> : null}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
