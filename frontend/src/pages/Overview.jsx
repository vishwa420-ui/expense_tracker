import React from "react";
import {
  ArrowUpRight,
  ChartNoAxesCombined,
  PiggyBank,
  Wallet,
} from "lucide-react";
import {
  clampPercent,
  hasFlow,
  money,
  monthName,
  num,
  trimTrend,
} from "../lib/format";
import { CashFlowChart, FlowLegend, SpendRanking } from "../components/charts";
import TransactionTable from "../components/TransactionTable";
import { CategoryDot, EmptyState, PanelHead, Progress } from "../components/ui";

export default function Overview({
  dashboard,
  transactions,
  budgets,
  categories,
  trend,
  breakdown,
  period,
  onAdd,
  onNavigate,
}) {
  const income = num(dashboard?.total_income);
  const expenses = num(dashboard?.total_expenses);
  const balance = num(dashboard?.balance ?? income - expenses);
  const kept = income - expenses;
  const entries = num(dashboard?.transaction_count);
  const rate = income > 0 ? (kept / income) * 100 : null;
  const visibleTrend = trimTrend(trend, period.year);
  const recent = transactions.slice(0, 6);
  const now = new Date();
  const isCurrentMonth =
    now.getFullYear() === period.year && now.getMonth() + 1 === period.month;
  const daysInMonth = new Date(period.year, period.month, 0).getDate();
  const daysCounted = isCurrentMonth ? now.getDate() : daysInMonth;
  const dailySpend = expenses / Math.max(1, daysCounted);
  const categoryIndex = (id) => {
    const index = categories.findIndex((category) => category.id === id);
    return index >= 0 ? index : 0;
  };
  const monthSpend = breakdown.reduce((sum, item) => sum + num(item.amount), 0);

  return (
    <>
      <section className="statement reveal">
        <div className="statement-head">
          <div>
            <p className="label">Monthly statement</p>
            <h2 className="statement-title">
              {monthName(period.month)} {period.year}
            </h2>
          </div>
          <span className="statement-meta">
            {entries} {entries === 1 ? "entry" : "entries"}
          </span>
        </div>

        <div className="statement-main">
          <div className="balance-block">
            <p className="label">Net balance</p>
            <p className={`balance-figure${balance < 0 ? " is-negative" : ""}`}>
              {money(balance)}
            </p>
            <p className="statement-note">
              {entries === 0
                ? "No entries for this month yet."
                : balance >= 0
                  ? "More came in than went out this month."
                  : "Spending is ahead of income this month."}
            </p>
          </div>

          <div className="savings-block">
            <p className="label">Savings rate</p>
            <p className={`savings-figure${rate !== null && rate < 0 ? " is-negative" : ""}`}>
              {rate === null ? "—" : `${rate.toFixed(0)}%`}
            </p>
            <div className="savings-track" aria-hidden="true">
              <span
                style={{
                  width: `${clampPercent(rate)}%`,
                  background: rate !== null && rate < 0 ? "var(--loss)" : "var(--brass)",
                }}
              />
            </div>
            <p className="statement-note">
              {income > 0 ? "Share of income not spent." : "Add income to calculate a rate."}
            </p>
          </div>
        </div>

        <dl className="statement-cells">
          <div>
            <dt>Income</dt>
            <dd className="gain">{money(income)}</dd>
            <small>Money in</small>
          </div>
          <div>
            <dt>Spending</dt>
            <dd className="loss">{money(expenses)}</dd>
            <small>Money out</small>
          </div>
          <div>
            <dt>Daily spend</dt>
            <dd>{money(dailySpend)}</dd>
            <small>{isCurrentMonth ? "Average so far this month" : "Average per day"}</small>
          </div>
        </dl>
      </section>

      <div className="overview-grid">
        <section className="panel chart-panel">
          <PanelHead
            title="Cash flow"
            sub="Income and spending, month by month"
          >
            <FlowLegend />
          </PanelHead>
          {hasFlow(visibleTrend) ? (
            <CashFlowChart rows={visibleTrend} />
          ) : (
            <EmptyState
              icon={ChartNoAxesCombined}
              title={`No movement in ${period.year} yet`}
              action={
                <button className="button ghost small" type="button" onClick={onAdd}>
                  Log a transaction
                </button>
              }
            >
              Your chart fills in as soon as income or spending is recorded.
            </EmptyState>
          )}
        </section>

        <section className="panel spend-panel">
          <PanelHead
            title="Where it went"
            sub={`${money(monthSpend)} spent in ${monthName(period.month)}`}
          >
            <button className="link-btn" type="button" onClick={() => onNavigate("Analytics")}>
              Analysis <ArrowUpRight size={14} />
            </button>
          </PanelHead>
          <SpendRanking
            items={breakdown}
            categories={categories}
            empty={
              <EmptyState icon={PiggyBank} title="No spending recorded">
                Add an expense to see how your categories compare.
              </EmptyState>
            }
          />
        </section>
      </div>

      <div className="overview-grid">
        <section className="panel">
          <PanelHead title="Recent entries" sub="The latest movements in your ledger">
            <button className="link-btn" type="button" onClick={() => onNavigate("Transactions")}>
              All entries <ArrowUpRight size={14} />
            </button>
          </PanelHead>
          <TransactionTable items={recent} categories={categories} />
        </section>

        <section className="panel">
          <PanelHead title="Budgets" sub={`Limits for ${monthName(period.month)}`}>
            <button className="link-btn" type="button" onClick={() => onNavigate("Budgets")}>
              Manage <ArrowUpRight size={14} />
            </button>
          </PanelHead>
          {budgets.length ? (
            <div className="budget-mini-list">
              {[...budgets]
                .sort((a, b) => String(a.category_name).localeCompare(String(b.category_name)))
                .slice(0, 4)
                .map((budget) => {
                const spent = num(budget.spent);
                const limit = num(budget.budget_amount);
                const pct = limit ? (spent / limit) * 100 : 0;
                const remaining = num(budget.remaining ?? limit - spent);
                const over = remaining < 0;
                return (
                  <div className="budget-mini" key={budget.budget_id}>
                    <div className="budget-mini-head">
                      <span className="rank-name">
                        <CategoryDot index={categoryIndex(budget.category_id)} />
                        {budget.category_name}
                      </span>
                      <b>
                        {money(spent)} <small>/ {money(limit)}</small>
                      </b>
                    </div>
                    <Progress
                      value={pct}
                      tone={over ? "loss" : pct >= 80 ? "brass" : "pine"}
                    />
                    <div className="budget-mini-foot">
                      <span>{Math.round(pct)}% used</span>
                      <span className={over ? "loss" : ""}>
                        {over ? `${money(Math.abs(remaining))} over` : `${money(remaining)} left`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={Wallet}
              title="No budgets set"
              action={
                <button className="button ghost small" type="button" onClick={() => onNavigate("Budgets")}>
                  Create a budget
                </button>
              }
            >
              Set a monthly limit for a category to track it here.
            </EmptyState>
          )}
        </section>
      </div>
    </>
  );
}
