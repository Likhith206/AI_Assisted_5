import { useMemo, useState } from 'react';
import EmptyState from './EmptyState.jsx';
import ExpenseList from './ExpenseList.jsx';
import Icon from './Icon.jsx';
import { sumAmounts } from '../utils/analytics.js';
import { formatMonth } from '../utils/date.js';
import { formatCurrency } from '../utils/format.js';
import './ExpensesPage.css';

export default function ExpensesPage({ expenses, categories, categoryMap, selectedMonth, onAddExpense, onDeleteExpense }) {
  const [scope, setScope] = useState('month');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const visible = useMemo(
    () =>
      expenses.filter(
        (e) =>
          (scope === 'all' || e.date.startsWith(selectedMonth)) &&
          (categoryFilter === 'all' || e.category === categoryFilter)
      ),
    [expenses, scope, selectedMonth, categoryFilter]
  );

  const scopeLabel = scope === 'all' ? 'All time' : formatMonth(selectedMonth);
  const filtered = scope !== 'all' || categoryFilter !== 'all';

  return (
    <section className="card">
      <div className="expenses-toolbar">
        <div className="segmented" role="group" aria-label="Date range">
          <button
            type="button"
            className={scope === 'month' ? 'active' : ''}
            aria-pressed={scope === 'month'}
            onClick={() => setScope('month')}
          >
            {formatMonth(selectedMonth, { month: 'short', year: 'numeric' })}
          </button>
          <button
            type="button"
            className={scope === 'all' ? 'active' : ''}
            aria-pressed={scope === 'all'}
            onClick={() => setScope('all')}
          >
            All time
          </button>
        </div>

        <label className="expenses-filter">
          <span className="visually-hidden">Filter by category</span>
          <select
            className="input"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>

        <div className="expenses-total">
          <span>{visible.length} expense{visible.length === 1 ? '' : 's'}</span>
          <strong>{formatCurrency(sumAmounts(visible))}</strong>
        </div>
      </div>

      {expenses.length === 0 ? (
        <EmptyState
          title="No expenses yet"
          message="Everything you add will be listed here, newest first."
          action={
            <button type="button" className="btn btn-primary" onClick={onAddExpense}>
              <Icon name="plus" />
              Add expense
            </button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title="No matching expenses"
          message={`Nothing found for ${scopeLabel}${categoryFilter !== 'all' ? ' in this category' : ''}.`}
          action={
            filtered && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setScope('all');
                  setCategoryFilter('all');
                }}
              >
                Show all expenses
              </button>
            )
          }
        />
      ) : (
        <ExpenseList expenses={visible} categoryMap={categoryMap} onDelete={onDeleteExpense} />
      )}
    </section>
  );
}
