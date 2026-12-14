import { useCallback, useEffect, useMemo, useState } from 'react';
import CategoryManager from './components/CategoryManager.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import Dashboard from './components/Dashboard.jsx';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpensesPage from './components/ExpensesPage.jsx';
import Icon from './components/Icon.jsx';
import Modal from './components/Modal.jsx';
import MonthPicker from './components/MonthPicker.jsx';
import Navbar from './components/Navbar.jsx';
import { DEFAULT_CATEGORIES, STORAGE_KEYS } from './data/defaults.js';
import useLocalStorage from './hooks/useLocalStorage.js';
import { sortByDateDesc } from './utils/analytics.js';
import { downloadExpensesCsv } from './utils/csv.js';
import { currentMonthKey, formatDate } from './utils/date.js';
import { formatCurrency } from './utils/format.js';
import './App.css';

const isExpenseArray = (value) =>
  Array.isArray(value) &&
  value.every((e) => e && typeof e.id === 'string' && typeof e.amount === 'number' && typeof e.date === 'string');

const isCategoryArray = (value) =>
  Array.isArray(value) && value.every((c) => c && typeof c.id === 'string' && typeof c.name === 'string');

const PAGE_TITLES = {
  dashboard: { title: 'Dashboard', subtitle: 'Your spending at a glance' },
  expenses: { title: 'Expenses', subtitle: 'Every expense, newest first' },
  categories: { title: 'Categories', subtitle: 'Organise how your spending is tagged' },
};

export default function App() {
  const [expenses, setExpenses] = useLocalStorage(STORAGE_KEYS.expenses, [], isExpenseArray);
  const [categories, setCategories] = useLocalStorage(
    STORAGE_KEYS.categories,
    DEFAULT_CATEGORIES,
    isCategoryArray
  );

  const [view, setView] = useState('dashboard');
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);
  const [isFormOpen, setFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [toast, setToast] = useState(null);

  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c])),
    [categories]
  );
  const sortedExpenses = useMemo(() => sortByDateDesc(expenses), [expenses]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  // A fresh object each time so repeating the same message restarts the timer.
  const notify = (text) => setToast({ text, id: Date.now() });

  const openForm = useCallback(() => setFormOpen(true), []);
  const closeForm = useCallback(() => setFormOpen(false), []);
  const cancelDelete = useCallback(() => setPendingDelete(null), []);

  // ----- Expenses -----
  const addExpense = (expense) => {
    setExpenses((prev) => [expense, ...prev]);
    setFormOpen(false);
    setSelectedMonth(expense.date.slice(0, 7));
    notify(`Added ${formatCurrency(expense.amount)} to ${categoryMap[expense.category]?.name}`);
  };

  const confirmDeleteExpense = () => {
    setExpenses((prev) => prev.filter((e) => e.id !== pendingDelete.id));
    setPendingDelete(null);
    notify('Expense deleted');
  };

  // ----- Categories -----
  const addCategory = (category) => {
    setCategories((prev) => [...prev, category]);
    notify(`Category “${category.name}” created`);
  };

  const updateCategory = (updated) => {
    setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    notify('Category updated');
  };

  const deleteCategory = (id, reassignTo) => {
    if (reassignTo) {
      setExpenses((prev) => prev.map((e) => (e.category === id ? { ...e, category: reassignTo } : e)));
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
    notify(reassignTo ? `Expenses moved to ${categoryMap[reassignTo]?.name}; category deleted` : 'Category deleted');
  };

  // ----- Export -----
  const exportCsv = () => {
    if (sortedExpenses.length === 0) return;
    downloadExpensesCsv(sortedExpenses, categoryMap);
    notify(`Exported ${sortedExpenses.length} expense${sortedExpenses.length === 1 ? '' : 's'} to CSV`);
  };

  const page = PAGE_TITLES[view];
  const showMonthPicker = view !== 'categories' && expenses.length > 0;

  return (
    <div className="app">
      <Navbar
        view={view}
        onNavigate={setView}
        onAddExpense={openForm}
        onExport={exportCsv}
        canExport={expenses.length > 0}
      />

      <main className="main">
        <header className="page-header">
          <div>
            <h1 className="page-title">{page.title}</h1>
            <p className="page-subtitle">{page.subtitle}</p>
          </div>
          {showMonthPicker && (
            <MonthPicker value={selectedMonth} onChange={setSelectedMonth} expenses={expenses} />
          )}
        </header>

        {view === 'dashboard' && (
          <Dashboard
            expenses={sortedExpenses}
            categoryMap={categoryMap}
            selectedMonth={selectedMonth}
            onSelectMonth={setSelectedMonth}
            onAddExpense={openForm}
            onDeleteExpense={setPendingDelete}
            onViewAll={() => setView('expenses')}
          />
        )}

        {view === 'expenses' && (
          <ExpensesPage
            expenses={sortedExpenses}
            categories={categories}
            categoryMap={categoryMap}
            selectedMonth={selectedMonth}
            onAddExpense={openForm}
            onDeleteExpense={setPendingDelete}
          />
        )}

        {view === 'categories' && (
          <CategoryManager
            categories={categories}
            expenses={expenses}
            onAdd={addCategory}
            onUpdate={updateCategory}
            onDelete={deleteCategory}
          />
        )}
      </main>

      {isFormOpen && (
        <Modal title="Add expense" description="Record a new expense." onClose={closeForm}>
          <ExpenseForm
            categories={categories}
            onSubmit={addExpense}
            onCancel={closeForm}
            onManageCategories={() => {
              setFormOpen(false);
              setView('categories');
            }}
          />
        </Modal>
      )}

      {pendingDelete && (
        <ConfirmDialog
          title="Delete this expense?"
          message={`${formatCurrency(pendingDelete.amount)} · ${
            categoryMap[pendingDelete.category]?.name ?? 'Uncategorized'
          } · ${formatDate(pendingDelete.date)}. This can't be undone.`}
          onConfirm={confirmDeleteExpense}
          onCancel={cancelDelete}
        />
      )}

      {toast && (
        <div className="toast" role="status" key={toast.id}>
          <Icon name="check" />
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
