import CategoryTag from './CategoryTag.jsx';
import Icon from './Icon.jsx';
import { UNCATEGORIZED } from '../utils/analytics.js';
import { formatDate } from '../utils/date.js';
import { formatCurrency } from '../utils/format.js';
import './ExpenseList.css';

/** Renders already-sorted expenses. Empty states are handled by the parent. */
export default function ExpenseList({ expenses, categoryMap, onDelete }) {
  return (
    <div className="expense-list" role="table" aria-label="Expenses">
      <div className="expense-row expense-head" role="row">
        <span role="columnheader">Date</span>
        <span role="columnheader">Category</span>
        <span role="columnheader">Note</span>
        <span role="columnheader" className="expense-amount">Amount</span>
        <span role="columnheader"><span className="visually-hidden">Actions</span></span>
      </div>

      {expenses.map((expense) => {
        const category = categoryMap[expense.category] || UNCATEGORIZED;
        return (
          <div className="expense-row" role="row" key={expense.id}>
            <span role="cell" className="expense-date">{formatDate(expense.date)}</span>
            <span role="cell" className="expense-category">
              <CategoryTag category={category} />
            </span>
            <span role="cell" className={`expense-note${expense.note ? '' : ' empty'}`} title={expense.note}>
              {expense.note || 'No note'}
            </span>
            <span role="cell" className="expense-amount">{formatCurrency(expense.amount)}</span>
            <span role="cell" className="expense-actions">
              <button
                type="button"
                className="icon-btn danger"
                onClick={() => onDelete(expense)}
                aria-label={`Delete ${formatCurrency(expense.amount)} expense from ${formatDate(expense.date)}`}
              >
                <Icon name="trash" />
              </button>
            </span>
          </div>
        );
      })}
    </div>
  );
}
