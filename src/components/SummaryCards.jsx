import Icon from './Icon.jsx';
import { formatMonth } from '../utils/date.js';
import { formatCurrency, formatPercent } from '../utils/format.js';
import './SummaryCards.css';

function ChangeValue({ change }) {
  if (change === null) return <span className="summary-value">New</span>;
  if (change === 0) return <span className="summary-value">0%</span>;
  const up = change > 0;
  // More spending is shown as "up" in red, less spending as "down" in green.
  return (
    <span className={`summary-value change ${up ? 'up' : 'down'}`}>
      <Icon name={up ? 'arrowUp' : 'arrowDown'} />
      {formatPercent(change)}
    </span>
  );
}

export default function SummaryCards({ total, previousTotal, change, count, previousMonth, topCategory, dailyAverage }) {
  const prevLabel = formatMonth(previousMonth, { month: 'short' });

  let changeNote;
  if (change === null) changeNote = `No spending in ${prevLabel} to compare`;
  else if (change === 0 && total === 0) changeNote = `No spending in either month`;
  else if (change === 0) changeNote = `Same as ${prevLabel} (${formatCurrency(previousTotal)})`;
  else changeNote = `${change > 0 ? 'More' : 'Less'} than ${prevLabel} (${formatCurrency(previousTotal)})`;

  return (
    <div className="summary-cards">
      <article className="summary-card highlight">
        <div className="summary-head">
          <span className="summary-label">Total spent</span>
          <span className="summary-icon"><Icon name="wallet" /></span>
        </div>
        <span className="summary-value">{formatCurrency(total)}</span>
        <span className="summary-note">{formatCurrency(dailyAverage)} average per day</span>
      </article>

      <article className="summary-card">
        <div className="summary-head">
          <span className="summary-label">vs last month</span>
          <span className="summary-icon"><Icon name="trend" /></span>
        </div>
        <ChangeValue change={change} />
        <span className="summary-note">{changeNote}</span>
      </article>

      <article className="summary-card">
        <div className="summary-head">
          <span className="summary-label">Transactions</span>
          <span className="summary-icon"><Icon name="receipt" /></span>
        </div>
        <span className="summary-value">{count}</span>
        <span className="summary-note">
          {count ? `${formatCurrency(total / count)} on average` : 'No expenses this month'}
        </span>
      </article>

      <article className="summary-card">
        <div className="summary-head">
          <span className="summary-label">Top category</span>
          <span className="summary-icon"><Icon name="pie" /></span>
        </div>
        <span className="summary-value summary-value-text">{topCategory ? topCategory.name : '—'}</span>
        <span className="summary-note">
          {topCategory
            ? `${formatCurrency(topCategory.value)} · ${formatPercent(topCategory.percent)} of spending`
            : 'Nothing spent yet'}
        </span>
      </article>
    </div>
  );
}
