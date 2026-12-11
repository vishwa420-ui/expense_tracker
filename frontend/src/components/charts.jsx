import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CATEGORY_COLORS, compactMoney, money, num } from "../lib/format";
import { CategoryDot } from "./ui";

function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tip">
      <span className="chart-tip-label">{label}</span>
      {payload.map((entry) => (
        <div className="chart-tip-row" key={entry.dataKey}>
          <i style={{ background: entry.color }} aria-hidden="true" />
          <span>{entry.name}</span>
          <b>{money(entry.value)}</b>
        </div>
      ))}
    </div>
  );
}

export function FlowLegend() {
  return (
    <div className="legend" aria-hidden="true">
      <span className="legend-item"><i className="swatch income" />Income</span>
      <span className="legend-item"><i className="swatch expense" />Spending</span>
    </div>
  );
}

export function CashFlowChart({ rows }) {
  return (
    <div className="chart-frame">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 10, right: 4, left: -10, bottom: 0 }}>
          <CartesianGrid stroke="var(--rule)" strokeDasharray="2 5" vertical={false} />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tickMargin={10}
            tick={{ fill: "var(--faint)", fontSize: 11 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={58}
            tick={{ fill: "var(--faint)", fontSize: 11 }}
            tickFormatter={(value) => compactMoney(value)}
          />
          <Tooltip content={<ChartTip />} cursor={{ stroke: "var(--rule-strong)" }} />
          <Area
            type="monotone"
            dataKey="income"
            name="Income"
            stroke="var(--gain)"
            strokeWidth={2}
            fill="var(--gain)"
            fillOpacity={0.08}
            activeDot={{ r: 4, strokeWidth: 2, fill: "var(--sheet)" }}
          />
          <Area
            type="monotone"
            dataKey="expense"
            name="Spending"
            stroke="var(--loss)"
            strokeWidth={2}
            fill="var(--loss)"
            fillOpacity={0.06}
            activeDot={{ r: 4, strokeWidth: 2, fill: "var(--sheet)" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonthlyBars({ rows }) {
  return (
    <div className="chart-frame">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 10, right: 4, left: -10, bottom: 0 }} barGap={3}>
          <CartesianGrid stroke="var(--rule)" strokeDasharray="2 5" vertical={false} />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tickMargin={10}
            tick={{ fill: "var(--faint)", fontSize: 11 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={58}
            tick={{ fill: "var(--faint)", fontSize: 11 }}
            tickFormatter={(value) => compactMoney(value)}
          />
          <Tooltip content={<ChartTip />} cursor={{ fill: "var(--paper)" }} />
          <Bar dataKey="income" name="Income" fill="var(--gain)" radius={[3, 3, 0, 0]} maxBarSize={18} />
          <Bar dataKey="expense" name="Spending" fill="var(--loss)" radius={[3, 3, 0, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SpendRanking({ items, empty, categories = [] }) {
  const allRows = (Array.isArray(items) ? items : []).filter(
    (item) => num(item.amount) > 0
  );
  const total = allRows.reduce((sum, item) => sum + num(item.amount), 0);
  const rows = [...allRows]
    .sort((a, b) => num(b.amount) - num(a.amount))
    .slice(0, 6);
  if (!rows.length) return empty;

  const categoryIndex = (name) => {
    const index = categories.findIndex((category) => category.name === name);
    return index >= 0 ? index : 0;
  };

  return (
    <div className="rank-list">
      {rows.map((item, index) => {
        const share = total ? (num(item.amount) / total) * 100 : 0;
        const width = (num(item.amount) / num(rows[0].amount)) * 100;
        const colorIndex = categoryIndex(item.category);
        return (
          <div className="rank-row" key={item.category || index}>
            <div className="rank-line">
              <span className="rank-name">
                <CategoryDot index={colorIndex} />
                {item.category}
              </span>
              <span className="rank-figure">
                {money(item.amount)}
                <small>{share.toFixed(share < 10 ? 1 : 0)}%</small>
              </span>
            </div>
            <div className="rank-track">
              <span
                className="rank-fill"
                style={{
                  width: `${Math.max(2, width)}%`,
                  background: CATEGORY_COLORS[colorIndex % CATEGORY_COLORS.length],
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
