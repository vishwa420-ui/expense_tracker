import React from "react";
import {
  ArrowLeftRight,
  ChartNoAxesCombined,
  LayoutDashboard,
  LogOut,
  Tags,
  Wallet,
  X,
} from "lucide-react";
import { money, num } from "../lib/format";

const NAV = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Transactions", icon: ArrowLeftRight },
  { label: "Budgets", icon: Wallet },
  { label: "Analytics", icon: ChartNoAxesCombined },
  { label: "Categories", icon: Tags },
];

export default function Sidebar({
  page,
  onNavigate,
  user,
  yearly,
  onLogout,
  open,
  onClose,
}) {
  const name = user?.name || user?.email?.split("@")[0] || "Account";
  const initial = name.slice(0, 1).toUpperCase();
  const net = num(yearly?.net_balance);

  return (
    <aside className={`sidebar${open ? " is-open" : ""}`}>
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">M</span>
        <span className="brand-text">
          <span className="brand-word">Moneta</span>
          <span className="brand-sub">personal ledger</span>
        </span>
        <button className="icon-ghost sidebar-close" onClick={onClose} aria-label="Close menu">
          <X size={18} />
        </button>
      </div>

      <p className="nav-label">Menu</p>
      <nav className="nav" aria-label="Main">
        {NAV.map(({ label, icon: Icon }) => (
          <button
            key={label}
            className={`nav-item${page === label ? " is-active" : ""}`}
            onClick={() => {
              onNavigate(label);
              onClose();
            }}
            aria-current={page === label ? "page" : undefined}
          >
            <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-foot">
        <div className="ytd">
          <span className="ytd-label">Year to date</span>
          <strong className={`ytd-value ${net < 0 ? "is-negative" : ""}`}>{money(net)}</strong>
          <span className="ytd-note">Net cash flow across the year</span>
        </div>
        <div className="profile">
          <span className="avatar" aria-hidden="true">{initial}</span>
          <span className="profile-meta">
            <strong>{name}</strong>
            <small>Personal account</small>
          </span>
          <button className="icon-ghost" onClick={onLogout} aria-label="Sign out" title="Sign out">
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </aside>
  );
}
