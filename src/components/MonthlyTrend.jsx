import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import EmptyState from './EmptyState.jsx';
import { formatCompactCurrency, formatCurrency } from '../utils/format.js';
import './Charts.css';

const BAR_COLOR = '#c7d2fe';
const BAR_SELECTED = '#4f46e5';

function TrendTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <span className="chart-tooltip-label">{item.fullLabel}</span>
      <span className="chart-tooltip-value">{formatCurrency(item.total)}</span>
    </div>
  );
}

export default function MonthlyTrend({ data, selectedMonth, onSelectMonth }) {
  const hasData = data.some((d) => d.total > 0);
  const average = data.reduce((sum, d) => sum + d.total, 0) / data.length;

  return (
    <section className="card chart-card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Monthly trend</h2>
          <p className="card-subtitle">
            Last 6 months{hasData ? ` · ${formatCurrency(average)} average` : ''}
          </p>
        </div>
      </div>

      {!hasData ? (
        <EmptyState
          icon="trend"
          title="No spending in this period"
          message="Monthly totals for the last 6 months will show here."
          compact
        />
      ) : (
        <div className="card-body">
          <div className="trend-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#eef0f4" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={{ stroke: '#cfd5e2' }}
                  tick={{ fill: '#5b6475', fontSize: 12 }}
                />
                <YAxis
                  tickFormatter={formatCompactCurrency}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#8a93a6', fontSize: 12 }}
                  width={56}
                />
                <Tooltip content={<TrendTooltip />} cursor={{ fill: 'rgba(79, 70, 229, 0.06)' }} />
                <Bar
                  dataKey="total"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={44}
                  isAnimationActive={false}
                  onClick={(entry) => {
                    const key = entry?.payload?.key ?? entry?.key;
                    if (key) onSelectMonth(key);
                  }}
                  className="trend-bar"
                >
                  {data.map((item) => (
                    <Cell key={item.key} fill={item.key === selectedMonth ? BAR_SELECTED : BAR_COLOR} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="chart-hint">Click a bar to view that month.</p>
        </div>
      )}
    </section>
  );
}
