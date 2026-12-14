// Change this one constant to switch the display currency (e.g. 'INR', 'EUR').
export const CURRENCY = 'USD';

const currencyFormatter = new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: CURRENCY,
});

const compactFormatter = new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: CURRENCY,
  notation: 'compact',
  maximumFractionDigits: 1,
});

export const formatCurrency = (value) => currencyFormatter.format(value || 0);
export const formatCompactCurrency = (value) => compactFormatter.format(value || 0);

export function formatPercent(value) {
  const abs = Math.abs(value);
  return `${abs >= 100 ? abs.toFixed(0) : abs.toFixed(1)}%`;
}

export function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export const roundMoney = (value) => Math.round(value * 100) / 100;
