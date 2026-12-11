import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import TransactionTable from "../components/TransactionTable";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "income", label: "Income" },
  { value: "expense", label: "Spending" },
];

export default function Transactions({ items, categories, onDelete, onAdd }) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return items.filter((entry) => {
      if (type !== "all" && entry.type !== type) return false;
      if (!needle) return true;
      return `${entry.description || ""} ${entry.categoryName || ""}`
        .toLowerCase()
        .includes(needle);
    });
  }, [items, search, type]);

  const emptyCopy = items.length
    ? {
        title: "No entries match this view",
        text: "Clear the search or switch the filter to see the rest of your ledger.",
      }
    : {
        title: "Your ledger is empty",
        text: "Add your first transaction to start building a record.",
      };

  return (
    <section className="panel">
      <div className="toolbar">
        <label className="search">
          <Search size={16} aria-hidden="true" />
          <span className="sr-only">Search entries</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search description or category"
            type="search"
          />
        </label>

        <div className="toolbar-right">
          <span className="toolbar-icon" aria-hidden="true">
            <SlidersHorizontal size={15} />
          </span>
          <div className="segmented" role="group" aria-label="Filter by type">
            {FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                className={`seg-btn${type === filter.value ? " is-active" : ""}`}
                onClick={() => setType(filter.value)}
                aria-pressed={type === filter.value}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="toolbar-meta">
        <span>
          {filtered.length} {filtered.length === 1 ? "entry" : "entries"}
          {search || type !== "all" ? ` of ${items.length}` : ""}
        </span>
        {items.length >= 200 ? <span>Showing the 200 most recent entries</span> : null}
      </div>

      <TransactionTable
        items={filtered}
        categories={categories}
        onDelete={onDelete}
        empty={
          <div className="empty">
            <strong>{emptyCopy.title}</strong>
            <p>{emptyCopy.text}</p>
            {!items.length ? (
              <button className="button ghost small" type="button" onClick={onAdd}>
                Add transaction
              </button>
            ) : null}
          </div>
        }
      />
    </section>
  );
}
