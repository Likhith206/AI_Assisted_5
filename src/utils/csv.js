import { todayISO } from './date.js';
import { UNCATEGORIZED } from './analytics.js';

function escapeCell(value) {
  let text = value === null || value === undefined ? '' : String(value);
  // Neutralise spreadsheet formula injection in free-text fields.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  if (/[",\r\n]/.test(text)) text = `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function expensesToCsv(expenses, categoryMap) {
  const header = ['ID', 'Amount', 'Category', 'Date', 'Note'];
  const rows = expenses.map((e) => [
    e.id,
    e.amount.toFixed(2),
    (categoryMap[e.category] || UNCATEGORIZED).name,
    e.date,
    e.note,
  ]);
  return [header, ...rows].map((row) => row.map(escapeCell).join(',')).join('\r\n');
}

export function downloadExpensesCsv(expenses, categoryMap) {
  const csv = expensesToCsv(expenses, categoryMap);
  // BOM so Excel opens UTF-8 (currency symbols, accents) correctly.
  const blob = new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `expenses-${todayISO()}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
