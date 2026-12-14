import { useMemo } from 'react';
import Icon from './Icon.jsx';
import { currentMonthKey, formatMonth, shiftMonth } from '../utils/date.js';
import './MonthPicker.css';

/** Prev/next arrows plus a dropdown of the last 24 months and any month that has data. */
export default function MonthPicker({ value, onChange, expenses }) {
  const thisMonth = currentMonthKey();

  const options = useMemo(() => {
    const keys = new Set(Array.from({ length: 24 }, (_, i) => shiftMonth(thisMonth, -i)));
    expenses.forEach((e) => keys.add(e.date.slice(0, 7)));
    keys.add(value);
    return [...keys].sort().reverse();
  }, [expenses, thisMonth, value]);

  return (
    <div className="month-picker">
      <button
        type="button"
        className="icon-btn"
        onClick={() => onChange(shiftMonth(value, -1))}
        aria-label="Previous month"
      >
        <Icon name="chevronLeft" />
      </button>
      <label className="month-picker-select">
        <span className="visually-hidden">Select month</span>
        <Icon name="calendar" />
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((key) => (
            <option key={key} value={key}>
              {formatMonth(key)}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className="icon-btn"
        onClick={() => onChange(shiftMonth(value, 1))}
        disabled={value >= options[0]}
        aria-label="Next month"
      >
        <Icon name="chevronRight" />
      </button>
    </div>
  );
}
