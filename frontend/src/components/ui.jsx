import React from "react";
import { CATEGORY_COLORS, clampPercent, num } from "../lib/format";

export function PanelHead({ title, sub, children }) {
  return (
    <div className="panel-head">
      <div>
        <h2 className="panel-title">{title}</h2>
        {sub ? <p className="panel-sub">{sub}</p> : null}
      </div>
      {children ? <div className="panel-actions">{children}</div> : null}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="empty">
      {Icon ? (
        <span className="empty-icon" aria-hidden="true">
          <Icon size={20} strokeWidth={1.6} />
        </span>
      ) : null}
      <strong>{title}</strong>
      {children ? <p>{children}</p> : null}
      {action}
    </div>
  );
}

export function Progress({ value, tone = "pine", large = false }) {
  const percent = clampPercent(value);
  return (
    <div
      className={`progress${large ? " is-large" : ""}`}
      role="progressbar"
      aria-valuenow={Math.round(num(value))}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span className={`progress-fill tone-${tone}`} style={{ width: `${percent}%` }} />
    </div>
  );
}

export function CategoryDot({ index = 0 }) {
  return (
    <span
      className="category-dot"
      style={{ background: CATEGORY_COLORS[index % CATEGORY_COLORS.length] }}
      aria-hidden="true"
    />
  );
}
