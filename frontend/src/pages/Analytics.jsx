import React from "react";
import { ChartNoAxesCombined, PieChart } from "lucide-react";
import { hasFlow, money, monthName, num, trimTrend } from "../lib/format";
import { FlowLegend, MonthlyBars, SpendRanking } from "../components/charts";
import { EmptyState, PanelHead } from "../components/ui";

export default function Analytics({ yearly, trend, breakdown, categories, period, onAdd }) {
  const income = num(yearly?.total_income);
  const expenses = num(yearly?.total_expenses);
  const net = num(yearly?.net_balance ?? income - expenses);
  const rate = income > 0 ? (net / income) * 100 : null;
  const rows = trimTrend(trend, period.year);
  const sorted = [...breakdown].sort((a, b) => num(b.amount) - num(a.amount));
  const top = sorted[0];
  const monthTotal = sorted.reduce((sum, item) => sum + num(item.amount), 0);
  const topShare = top && monthTotal ? (num(top.amount) / monthTotal) * 100 : 0;

  return (
    <>
      <div className="summary-strip">
        <div className="summary-cell">
          <span>Income in {period.year}</span>
          <strong className="gain">{money(income)}</strong>
          <small>Recorded across the year</small>
        </div>
        <div className="summary-cell">
          <span>Spending in {period.year}</span>
          <strong className="loss">{money(expenses)}</strong>
          <small>Recorded across the year</small>
        </div>
        <div className="summary-cell">
          <span>Net cash flow</span>
          <strong className={net < 0 ? "loss" : ""}>{money(net)}</strong>
          <small>{rate === null ? "No income recorded" : `${rate.toFixed(0)}% of income kept`}</small>
        </div>
      </div>

      <div className="overview-grid">
        <section className="panel chart-panel">
          <PanelHead title="Yearly trend" sub={`Income and spending through ${period.year}`}>
            <FlowLegend />
          </PanelHead>
          {hasFlow(rows) ? (
            <MonthlyBars rows={rows} />
          ) : (
            <EmptyState
              icon={ChartNoAxesCombined}
              title={`Nothing recorded in ${period.year}`}
              action={
                <button className="button ghost small" type="button" onClick={onAdd}>
                  Add a transaction
                </button>
              }
            >
              Monthly bars appear once there is income or spending to compare.
            </EmptyState>
          )}
        </section>

        <section className="panel spend-panel">
          <PanelHead
            title="Category mix"
            sub={`${monthName(period.month)} ${period.year} spending`}
          >
            {monthTotal ? <span className="panel-total">{money(monthTotal)}</span> : null}
          </PanelHead>
          <SpendRanking
            items={sorted}
            categories={categories}
            empty={
              <EmptyState icon={PieChart} title="No spending this month">
                Categories rank from highest to lowest once expenses are logged.
              </EmptyState>
            }
          />
          {top && monthTotal ? (
            <p className="insight">
              {top.category} is your largest expense at {topShare.toFixed(0)}% of the month.
            </p>
          ) : null}
        </section>
      </div>
    </>
  );
}
