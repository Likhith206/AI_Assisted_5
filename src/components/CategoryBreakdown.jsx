import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import EmptyState from './EmptyState.jsx';
import { formatCurrency, formatPercent } from '../utils/format.js';
import './Charts.css';

function BreakdownTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <span className="chart-tooltip-label">{item.name}</span>
      <span className="chart-tooltip-value">{formatCurrency(item.value)}</span>
      <span className="chart-tooltip-sub">{formatPercent(item.percent)} of month</span>
    </div>
  );
}

export default function CategoryBreakdown({ data, total, monthLabel }) {
  return (
    <section className="card chart-card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Spending by category</h2>
          <p className="card-subtitle">{monthLabel}</p>
        </div>
      </div>

      {data.length === 0 ? (
        <EmptyState
          icon="pie"
          title="No spending this month"
          message="Category breakdown will appear once you add expenses for this month."
          compact
        />
      ) : (
        <div className="card-body breakdown">
          <div className="donut">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="66%"
                  outerRadius="100%"
                  paddingAngle={data.length > 1 ? 2 : 0}
                  stroke={data.length > 1 ? '#ffffff' : 'none'}
                  strokeWidth={2}
                  isAnimationActive={false}
                >
                  {data.map((item) => (
                    <Cell key={item.id} fill={item.color} />
                  ))}
                </Pie>
                <Tooltip content={<BreakdownTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center" aria-hidden="true">
              <span className="donut-center-label">Total</span>
              <span className="donut-center-value">{formatCurrency(total)}</span>
            </div>
          </div>

          <ul className="breakdown-legend" aria-label="Category totals">
            {data.map((item) => (
              <li key={item.id} className="breakdown-item">
                <span className="breakdown-dot" style={{ '--dot': item.color }} aria-hidden="true" />
                <span className="breakdown-name">{item.name}</span>
                <span className="breakdown-percent">{formatPercent(item.percent)}</span>
                <span className="breakdown-value">{formatCurrency(item.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
