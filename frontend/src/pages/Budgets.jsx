import React from "react";
import { Plus, Trash2, Wallet } from "lucide-react";
import { clampPercent, money, monthName, num } from "../lib/format";
import { CategoryDot, EmptyState, Progress } from "../components/ui";

export default function Budgets({ items, categories, period, onAdd, onDelete }) {
  const sorted = [...items].sort((a, b) =>
    String(a.category_name).localeCompare(String(b.category_name))
  );

  const categoryIndex = (id) => {
    const index = categories.findIndex((category) => category.id === id);
    return index >= 0 ? index : 0;
  };

  const allocated = sorted.reduce((sum, item) => sum + num(item.budget_amount), 0);
  const spent = sorted.reduce((sum, item) => sum + num(item.spent), 0);
  const remaining = allocated - spent;

  return (
    <>
      <div className="summary-strip">
        <div className="summary-cell">
          <span>Allocated</span>
          <strong>{money(allocated)}</strong>
          <small>{monthName(period.month)} limits</small>
        </div>
        <div className="summary-cell">
          <span>Spent</span>
          <strong>{money(spent)}</strong>
          <small>{allocated ? `${Math.round((spent / allocated) * 100)}% of limits` : "No limits set"}</small>
        </div>
        <div className="summary-cell">
          <span>Remaining</span>
          <strong className={remaining < 0 ? "loss" : "gain"}>{money(remaining)}</strong>
          <small>{remaining < 0 ? "Over allocated" : "Still available"}</small>
        </div>
      </div>

      <div className="page-section-head">
        <div>
          <h2>Monthly limits</h2>
          <p>One budget per expense category, reviewed every month.</p>
        </div>
      </div>

      {items.length ? (
        <div className="budget-grid">
          {sorted.map((budget) => {
            const limit = num(budget.budget_amount);
            const used = num(budget.spent);
            const pct = limit ? (used / limit) * 100 : 0;
            const left = num(budget.remaining ?? limit - used);
            const over = left < 0;
            return (
              <article className="panel budget-card" key={budget.budget_id}>
                <div className="budget-top">
                  <span className="rank-name">
                    <CategoryDot index={categoryIndex(budget.category_id)} />
                    {budget.category_name}
                  </span>
                  <button
                    className="row-action"
                    type="button"
                    onClick={() => onDelete(budget)}
                    aria-label={`Delete ${budget.category_name} budget`}
                    title="Delete budget"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <p className="budget-figure">
                  <strong>{money(used)}</strong>
                  <span>of {money(limit)}</span>
                </p>

                <Progress
                  value={clampPercent(pct)}
                  tone={over ? "loss" : pct >= 80 ? "brass" : "pine"}
                  large
                />

                <div className="budget-foot">
                  <span className={`budget-pct${over ? " loss" : ""}`}>
                    {Math.round(pct)}% used{over ? " · over limit" : ""}
                  </span>
                  <span className={over ? "loss" : ""}>
                    {over ? `${money(Math.abs(left))} over` : `${money(left)} left`}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="panel">
          <EmptyState
            icon={Wallet}
            title={`No budgets for ${monthName(period.month)} ${period.year}`}
            action={
              <button className="button ghost small" type="button" onClick={onAdd}>
                <Plus size={15} /> Create a budget
              </button>
            }
          >
            Pick an expense category and set a monthly limit. Spending will be tracked against it automatically.
          </EmptyState>
        </div>
      )}
    </>
  );
}
