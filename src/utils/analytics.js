import { formatMonth, shiftMonth } from './date.js';
import { roundMoney } from './format.js';

export const UNCATEGORIZED = { id: '__none__', name: 'Uncategorized', color: '#94a3b8' };

export function sortByDateDesc(expenses) {
  // Array.prototype.sort is stable, so same-day items keep newest-first insertion order.
  return [...expenses].sort((a, b) => b.date.localeCompare(a.date));
}

export function expensesInMonth(expenses, monthKey) {
  return expenses.filter((e) => e.date.startsWith(monthKey));
}

export function sumAmounts(expenses) {
  return roundMoney(expenses.reduce((sum, e) => sum + e.amount, 0));
}

export function monthTotal(expenses, monthKey) {
  return sumAmounts(expensesInMonth(expenses, monthKey));
}

/** Percentage change; null when there is no previous spending to compare to. */
export function percentChange(current, previous) {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}

export function categoryBreakdown(monthExpenses, categoryMap) {
  const totals = new Map();
  monthExpenses.forEach((e) => {
    totals.set(e.category, (totals.get(e.category) || 0) + e.amount);
  });
  const grand = [...totals.values()].reduce((a, b) => a + b, 0);

  return [...totals.entries()]
    .map(([id, value]) => {
      const category = categoryMap[id] || UNCATEGORIZED;
      return {
        id,
        name: category.name,
        color: category.color,
        value: roundMoney(value),
        percent: grand ? (value / grand) * 100 : 0,
      };
    })
    .sort((a, b) => b.value - a.value);
}

/** Totals for the `count` months ending at (and including) `endMonthKey`. */
export function monthlyTrend(expenses, endMonthKey, count = 6) {
  const keys = Array.from({ length: count }, (_, i) => shiftMonth(endMonthKey, i - (count - 1)));
  const totals = Object.fromEntries(keys.map((k) => [k, 0]));
  expenses.forEach((e) => {
    const key = e.date.slice(0, 7);
    if (key in totals) totals[key] += e.amount;
  });
  return keys.map((key) => ({
    key,
    label: formatMonth(key, { month: 'short' }),
    fullLabel: formatMonth(key),
    total: roundMoney(totals[key]),
  }));
}
