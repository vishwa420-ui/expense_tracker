import React from "react";
import { ReceiptText, Trash2 } from "lucide-react";
import { formatDate, money } from "../lib/format";
import { CategoryDot, EmptyState } from "./ui";

export default function TransactionTable({
  items,
  categories,
  onDelete,
  empty,
}) {
  if (!items.length) {
    return (
      <div className="table-empty">
        {empty || (
          <EmptyState icon={ReceiptText} title="No entries yet">
            Log your first transaction and it will appear here.
          </EmptyState>
        )}
      </div>
    );
  }

  const colorIndex = (categoryId) => {
    const index = categories.findIndex((category) => category.id === categoryId);
    return index >= 0 ? index : 0;
  };

  return (
    <div className="table-scroll">
      <table className="ledger-table">
        <thead>
          <tr>
            <th>Entry</th>
            <th className="col-date">Date</th>
            <th className="align-right">Amount</th>
            {onDelete ? <th className="col-action"><span className="sr-only">Actions</span></th> : null}
          </tr>
        </thead>
        <tbody>
          {items.map((entry) => {
            const isIncome = entry.type === "income";
            return (
              <tr key={entry.id}>
                <td>
                  <div className="entry">
                    <CategoryDot index={colorIndex(entry.category_id)} />
                    <div className="entry-text">
                      <strong>{entry.description || entry.categoryName || "Entry"}</strong>
                      <span>{entry.categoryName || "Uncategorised"}</span>
                    </div>
                  </div>
                </td>
                <td className="col-date">{formatDate(entry.date)}</td>
                <td className={`align-right amount ${isIncome ? "in" : "out"}`}>
                  <span className="amount-sign">{isIncome ? "+" : "−"}</span>
                  {money(entry.amount)}
                </td>
                {onDelete ? (
                  <td className="col-action">
                    <button
                      type="button"
                      className="row-action"
                      onClick={() => onDelete(entry)}
                      aria-label={`Delete ${entry.description || "entry"}`}
                      title="Delete entry"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
