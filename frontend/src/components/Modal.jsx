import React, { useEffect, useRef, useState } from "react";
import { Check, LoaderCircle, X } from "lucide-react";
import api from "../api";
import { apiError, MONTHS, todayLocal } from "../lib/format";

const currentYear = new Date().getFullYear();

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function defaultTransactionDate(period) {
  const now = new Date();
  if (!period) return todayLocal();
  if (period.year === now.getFullYear() && period.month === now.getMonth() + 1) {
    return todayLocal();
  }
  const daysInMonth = new Date(period.year, period.month, 0).getDate();
  const day = Math.min(now.getDate(), daysInMonth);
  return `${period.year}-${String(period.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function initialForm(type, period) {
  if (type === "budget") {
    return {
      category_id: "",
      amount: "",
      month: String(period.month),
      year: String(period.year),
    };
  }
  if (type === "category") {
    return { name: "", type: "expense" };
  }
  return {
    transaction_type: "expense",
    amount: "",
    description: "",
    category_id: "",
    date: defaultTransactionDate(period),
  };
}

const TITLES = {
  transaction: { title: "Add transaction", sub: "Record money in or out." },
  budget: { title: "Create budget", sub: "Set a monthly limit for one category." },
  category: { title: "Add category", sub: "Create a label for your entries." },
};

export default function Modal({ type, categories, period, onClose, onSaved }) {
  const [form, setForm] = useState(() => initialForm(type, period));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const firstField = useRef(null);
  const dialogRef = useRef(null);
  const copy = TITLES[type];

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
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
    firstField.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const update = (key, value) =>
    setForm((previous) => ({ ...previous, [key]: value }));

  const setTransactionType = (next) => {
    setForm((previous) => {
      const selected = categories.find(
        (category) => category.id === Number(previous.category_id)
      );
      return {
        ...previous,
        transaction_type: next,
        category_id: selected && selected.type === next ? previous.category_id : "",
      };
    });
  };

  const setCategoryType = (next) => {
    setForm((previous) => ({ ...previous, type: next }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (type === "transaction") {
        await api.post("/transactions/", {
          description: form.description.trim() || null,
          amount: form.amount,
          type: form.transaction_type,
          category_id: Number(form.category_id),
          date: form.date,
        });
        const [year, month] = form.date.split("-").map(Number);
        onSaved("Transaction saved", { month, year });
      } else if (type === "budget") {
        await api.post("/budgets/", {
          category_id: Number(form.category_id),
          amount: form.amount,
          month: Number(form.month),
          year: Number(form.year),
        });
        onSaved("Budget created", { month: Number(form.month), year: Number(form.year) });
      } else {
        await api.post("/categories/", {
          name: form.name.trim(),
          type: form.type,
        });
        onSaved("Category added");
      }
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  const transactionCategories = categories.filter(
    (category) => category.type === form.transaction_type
  );
  const budgetCategories = categories.filter((category) => category.type === "expense");
  const budgetYears = [
    ...new Set(
      [period?.year, Number(form.year), currentYear - 1, currentYear, currentYear + 1].filter(
        (year) => Number.isInteger(Number(year)) && Number(year) > 2000
      )
    ),
  ].sort((a, b) => a - b);

  return (
    <div
      className="overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" ref={dialogRef}>
        <div className="modal-head">
          <div>
            <h2 className="modal-title" id="modal-title">{copy.title}</h2>
            <p className="modal-sub">{copy.sub}</p>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog">
            <X size={17} />
          </button>
        </div>

        <form className="form" onSubmit={submit}>
          {type === "transaction" ? (
            <>
              <div className="field">
                <span>Type</span>
                <div className="segmented type" role="group" aria-label="Transaction type">
                  <button
                    type="button"
                    className={`seg-btn${form.transaction_type === "expense" ? " is-active" : ""}`}
                    onClick={() => setTransactionType("expense")}
                    aria-pressed={form.transaction_type === "expense"}
                  >
                    Spending
                  </button>
                  <button
                    type="button"
                    className={`seg-btn${form.transaction_type === "income" ? " is-active" : ""}`}
                    onClick={() => setTransactionType("income")}
                    aria-pressed={form.transaction_type === "income"}
                  >
                    Income
                  </button>
                </div>
              </div>

              <label className="field">
                <span>Amount</span>
                <span className="money-field">
                  <i aria-hidden="true">₹</i>
                  <input
                    ref={firstField}
                    className="input"
                    type="number"
                    min="0.01"
                    step="0.01"
                    inputMode="decimal"
                    value={form.amount}
                    onChange={(event) => update("amount", event.target.value)}
                    placeholder="0.00"
                    required
                  />
                </span>
              </label>

              <label className="field">
                <span>Description <small className="field-hint">optional</small></span>
                <input
                  className="input"
                  value={form.description}
                  onChange={(event) => update("description", event.target.value)}
                  placeholder="What was this for?"
                  maxLength={500}
                />
              </label>

              <div className="form-row">
                <label className="field">
                  <span>Category</span>
                  <select
                    className="input"
                    value={form.category_id}
                    onChange={(event) => update("category_id", event.target.value)}
                    required
                  >
                    <option value="">Select category</option>
                    {transactionCategories.map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>Date</span>
                  <input
                    className="input"
                    type="date"
                    value={form.date}
                    onChange={(event) => update("date", event.target.value)}
                    required
                  />
                </label>
              </div>
            </>
          ) : null}

          {type === "budget" ? (
            <>
              <label className="field">
                <span>Expense category</span>
                <select
                  className="input"
                  value={form.category_id}
                  onChange={(event) => update("category_id", event.target.value)}
                  required
                >
                  <option value="">Select category</option>
                  {budgetCategories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Monthly limit</span>
                <span className="money-field">
                  <i aria-hidden="true">₹</i>
                  <input
                    ref={firstField}
                    className="input"
                    type="number"
                    min="0.01"
                    step="0.01"
                    inputMode="decimal"
                    value={form.amount}
                    onChange={(event) => update("amount", event.target.value)}
                    placeholder="0.00"
                    required
                  />
                </span>
              </label>

              <div className="form-row">
                <label className="field">
                  <span>Month</span>
                  <select
                    className="input"
                    value={form.month}
                    onChange={(event) => update("month", event.target.value)}
                  >
                    {MONTHS.map((month, index) => (
                      <option key={month} value={index + 1}>{month}</option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>Year</span>
                  <select
                    className="input"
                    value={form.year}
                    onChange={(event) => update("year", event.target.value)}
                  >
                    {budgetYears.map((year) => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </label>
              </div>
            </>
          ) : null}

          {type === "category" ? (
            <>
              <label className="field">
                <span>Name</span>
                <input
                  ref={firstField}
                  className="input"
                  value={form.name}
                  onChange={(event) => update("name", event.target.value)}
                  placeholder="e.g. Subscriptions"
                  maxLength={100}
                  required
                />
              </label>

              <div className="field">
                <span>Type</span>
                <div className="segmented type" role="group" aria-label="Category type">
                  <button
                    type="button"
                    className={`seg-btn${form.type === "expense" ? " is-active" : ""}`}
                    onClick={() => setCategoryType("expense")}
                    aria-pressed={form.type === "expense"}
                  >
                    Spending
                  </button>
                  <button
                    type="button"
                    className={`seg-btn${form.type === "income" ? " is-active" : ""}`}
                    onClick={() => setCategoryType("income")}
                    aria-pressed={form.type === "income"}
                  >
                    Income
                  </button>
                </div>
              </div>
            </>
          ) : null}

          {error ? <div className="form-error" role="alert">{error}</div> : null}

          <div className="modal-actions">
            <button className="button ghost" type="button" onClick={onClose}>Cancel</button>
            <button className="button primary" type="submit" disabled={busy}>
              {busy ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}
              {type === "transaction" ? "Save transaction" : type === "budget" ? "Create budget" : "Add category"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
