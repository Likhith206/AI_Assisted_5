import { useState } from 'react';
import CategoryTag from './CategoryTag.jsx';
import { NOTE_MAX_LENGTH } from '../data/defaults.js';
import { isValidISODate, todayISO } from '../utils/date.js';
import { createId, roundMoney } from '../utils/format.js';
import './ExpenseForm.css';

const MAX_AMOUNT = 1_000_000_000;

export function validateExpense(values, categories) {
  const errors = {};
  const amountText = String(values.amount).trim();
  const amount = Number(amountText);

  if (amountText === '') {
    errors.amount = 'Enter an amount.';
  } else if (!Number.isFinite(amount)) {
    errors.amount = 'Enter a valid number.';
  } else if (amount <= 0) {
    errors.amount = 'Amount must be greater than zero.';
  } else if (amount >= MAX_AMOUNT) {
    errors.amount = 'Amount is too large.';
  } else if (!/^\d*\.?\d*$/.test(amountText)) {
    errors.amount = 'Enter a plain number, e.g. 12.50.';
  } else if (!/^\d*(\.\d{0,2})?$/.test(amountText)) {
    errors.amount = 'Use at most 2 decimal places.';
  }

  if (!values.category || !categories.some((c) => c.id === values.category)) {
    errors.category = 'Please choose a category.';
  }

  if (!isValidISODate(values.date)) {
    errors.date = 'Choose a valid date.';
  }

  if (values.note.length > NOTE_MAX_LENGTH) {
    errors.note = `Note must be ${NOTE_MAX_LENGTH} characters or fewer.`;
  }

  return errors;
}

export default function ExpenseForm({ categories, onSubmit, onCancel, onManageCategories }) {
  const [values, setValues] = useState({ amount: '', category: '', date: todayISO(), note: '' });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const update = (field, value) => {
    const next = { ...values, [field]: value };
    setValues(next);
    // After the first submit attempt, re-validate live so errors clear as they're fixed.
    if (submitted) setErrors(validateExpense(next, categories));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    const found = validateExpense(values, categories);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    onSubmit({
      id: createId(),
      amount: roundMoney(Number(values.amount)),
      category: values.category,
      date: values.date,
      note: values.note.trim(),
    });
  };

  if (categories.length === 0) {
    return (
      <div className="expense-form-empty">
        <p>You need at least one category before adding expenses.</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button type="button" className="btn btn-primary" onClick={onManageCategories}>
            Create a category
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="expense-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label className="field-label" htmlFor="expense-amount">Amount</label>
        <input
          id="expense-amount"
          className={`input input-amount${errors.amount ? ' invalid' : ''}`}
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          value={values.amount}
          onChange={(e) => update('amount', e.target.value)}
          aria-invalid={Boolean(errors.amount)}
          aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
        />
        {errors.amount && <p id="expense-amount-error" className="field-error">{errors.amount}</p>}
      </div>

      <fieldset className="field expense-form-fieldset">
        <legend className="field-label">Category</legend>
        <div
          className={`category-picker${errors.category ? ' invalid' : ''}`}
          role="radiogroup"
          aria-invalid={Boolean(errors.category)}
        >
          {categories.map((category) => (
            <label
              key={category.id}
              className={`category-option${values.category === category.id ? ' selected' : ''}`}
            >
              <input
                type="radio"
                name="expense-category"
                value={category.id}
                checked={values.category === category.id}
                onChange={() => update('category', category.id)}
                className="visually-hidden"
              />
              <CategoryTag category={category} />
            </label>
          ))}
        </div>
        {errors.category && <p className="field-error">{errors.category}</p>}
      </fieldset>

      <div className="field">
        <label className="field-label" htmlFor="expense-date">Date</label>
        <input
          id="expense-date"
          className={`input${errors.date ? ' invalid' : ''}`}
          type="date"
          value={values.date}
          onChange={(e) => update('date', e.target.value)}
          aria-invalid={Boolean(errors.date)}
        />
        {errors.date && <p className="field-error">{errors.date}</p>}
      </div>

      <div className="field">
        <label className="field-label" htmlFor="expense-note">
          <span>Note <span className="field-hint">(optional)</span></span>
          <span className={`field-hint${values.note.length >= NOTE_MAX_LENGTH ? ' over' : ''}`}>
            {values.note.length}/{NOTE_MAX_LENGTH}
          </span>
        </label>
        <textarea
          id="expense-note"
          className={`input${errors.note ? ' invalid' : ''}`}
          rows={2}
          maxLength={NOTE_MAX_LENGTH}
          placeholder="What was this for?"
          value={values.note}
          onChange={(e) => update('note', e.target.value)}
        />
        {errors.note && <p className="field-error">{errors.note}</p>}
      </div>

      <div className="modal-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">Add expense</button>
      </div>
    </form>
  );
}
