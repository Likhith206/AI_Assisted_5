import { useMemo } from 'react';
import CategoryBreakdown from './CategoryBreakdown.jsx';
import EmptyState from './EmptyState.jsx';
import ExpenseList from './ExpenseList.jsx';
import Icon from './Icon.jsx';
import MonthlyTrend from './MonthlyTrend.jsx';
import SummaryCards from './SummaryCards.jsx';
import {
  categoryBreakdown,
  expensesInMonth,
  monthlyTrend,
  percentChange,
  sumAmounts,
} from '../utils/analytics.js';
import { currentMonthKey, daysInMonth, formatMonth, shiftMonth, todayISO } from '../utils/date.js';
import './Dashboard.css';

const RECENT_LIMIT = 5;

export default function Dashboard({
  expenses,
  categoryMap,
  selectedMonth,
  onSelectMonth,
  onAddExpense,
  onDeleteExpense,
  onViewAll,
}) {
  const stats = useMemo(() => {
    const previousMonth = shiftMonth(selectedMonth, -1);
    const monthExpenses = expensesInMonth(expenses, selectedMonth);
    const total = sumAmounts(monthExpenses);
    const previousTotal = sumAmounts(expensesInMonth(expenses, previousMonth));
    const breakdown = categoryBreakdown(monthExpenses, categoryMap);

    // For the current month, average over days elapsed so far; otherwise the full month.
    const days =
      selectedMonth === currentMonthKey() ? Number(todayISO().slice(8, 10)) : daysInMonth(selectedMonth);

    return {
      previousMonth,
      monthExpenses,
      total,
      previousTotal,
      change: percentChange(total, previousTotal),
      breakdown,
      trend: monthlyTrend(expenses, selectedMonth, 6),
      dailyAverage: total / days,
    };
  }, [expenses, categoryMap, selectedMonth]);

  if (expenses.length === 0) {
    return (
      <section className="card">
        <EmptyState
          icon="wallet"
          title="Start tracking your spending"
          message="Add your first expense to see monthly totals, category breakdowns and trends."
          action={
            <button type="button" className="btn btn-primary" onClick={onAddExpense}>
              <Icon name="plus" />
              Add your first expense
            </button>
          }
        />
      </section>
    );
  }

  const monthLabel = formatMonth(selectedMonth);
  const recent = stats.monthExpenses.slice(0, RECENT_LIMIT);

  return (
    <div className="dashboard">
      <SummaryCards
        total={stats.total}
        previousTotal={stats.previousTotal}
        change={stats.change}
        count={stats.monthExpenses.length}
        previousMonth={stats.previousMonth}
        topCategory={stats.breakdown[0]}
        dailyAverage={stats.dailyAverage}
      />

      <div className="dashboard-charts">
        <CategoryBreakdown data={stats.breakdown} total={stats.total} monthLabel={monthLabel} />
        <MonthlyTrend data={stats.trend} selectedMonth={selectedMonth} onSelectMonth={onSelectMonth} />
      </div>

      <section className="card">
        <div className="card-header dashboard-recent-header">
          <div>
            <h2 className="card-title">Recent expenses</h2>
            <p className="card-subtitle">{monthLabel}</p>
          </div>
          {stats.monthExpenses.length > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={onViewAll}>
              View all
              <Icon name="chevronRight" />
            </button>
          )}
        </div>
        {recent.length === 0 ? (
          <EmptyState
            title={`No expenses in ${monthLabel}`}
            message="Pick another month or add an expense for this one."
            compact
          />
        ) : (
          <ExpenseList expenses={recent} categoryMap={categoryMap} onDelete={onDeleteExpense} />
        )}
      </section>
    </div>
  );
}
