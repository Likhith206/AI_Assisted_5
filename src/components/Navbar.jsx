import Icon from './Icon.jsx';
import './Navbar.css';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'expenses', label: 'Expenses', icon: 'list' },
  { id: 'categories', label: 'Categories', icon: 'tag' },
];

export default function Navbar({ view, onNavigate, onAddExpense, onExport, canExport }) {
  return (
    <aside className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo">
          <Icon name="wallet" />
        </span>
        <span className="navbar-name">Spendwise</span>
      </div>

      <nav className="navbar-nav" aria-label="Main">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`navbar-link${view === item.id ? ' active' : ''}`}
            aria-current={view === item.id ? 'page' : undefined}
            onClick={() => onNavigate(item.id)}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="navbar-actions">
        <button type="button" className="btn btn-primary navbar-add" onClick={onAddExpense}>
          <Icon name="plus" />
          <span>Add expense</span>
        </button>
        <button
          type="button"
          className="btn navbar-export"
          onClick={onExport}
          disabled={!canExport}
          title={canExport ? 'Download all expenses as CSV' : 'No expenses to export'}
        >
          <Icon name="download" />
          <span>Export CSV</span>
        </button>
      </div>
    </aside>
  );
}
