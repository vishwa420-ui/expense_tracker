import React from "react";
import { Plus, Tags, Trash2 } from "lucide-react";
import { CategoryDot, EmptyState, PanelHead } from "../components/ui";

export default function Categories({ items, onAdd, onDelete }) {
  const groups = [
    { type: "expense", title: "Spending categories", note: "Used to sort money going out." },
    { type: "income", title: "Income categories", note: "Used to sort money coming in." },
  ];

  return (
    <>
      <div className="category-columns">
        {groups.map((group) => {
          const rows = items.filter((item) => item.type === group.type);
          return (
            <section className="panel" key={group.type}>
              <PanelHead title={group.title} sub={group.note}>
                <span className="panel-total">{rows.length}</span>
              </PanelHead>

              {rows.length ? (
                <ul className="category-list">
                  {rows.map((category) => (
                    <li className="category-row" key={category.id}>
                      <span className="rank-name">
                        <CategoryDot index={items.findIndex((item) => item.id === category.id)} />
                        {category.name}
                      </span>
                      <button
                        className="row-action"
                        type="button"
                        onClick={() => onDelete(category)}
                        aria-label={`Delete ${category.name}`}
                        title="Delete category"
                      >
                        <Trash2 size={15} />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  icon={Tags}
                  title={`No ${group.type} categories`}
                  action={
                    <button className="button ghost small" type="button" onClick={onAdd}>
                      <Plus size={15} /> Add category
                    </button>
                  }
                >
                  Add one to start grouping these entries.
                </EmptyState>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
