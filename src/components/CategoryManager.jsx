import { useMemo, useState } from 'react';
import ConfirmDialog from './ConfirmDialog.jsx';
import EmptyState from './EmptyState.jsx';
import Icon from './Icon.jsx';
import { CATEGORY_NAME_MAX_LENGTH, COLOR_PRESETS } from '../data/defaults.js';
import { createId, formatCurrency } from '../utils/format.js';
import './CategoryManager.css';

function validateCategory({ name, color }, categories, editingId = null) {
  const trimmed = name.trim();
  if (!trimmed) return 'Category name is required.';
  if (trimmed.length > CATEGORY_NAME_MAX_LENGTH) {
    return `Name must be ${CATEGORY_NAME_MAX_LENGTH} characters or fewer.`;
  }
  const duplicate = categories.some(
    (c) => c.id !== editingId && c.name.toLowerCase() === trimmed.toLowerCase()
  );
  if (duplicate) return 'A category with this name already exists.';
  if (!/^#[0-9a-f]{6}$/i.test(color)) return 'Choose a valid colour.';
  return null;
}

function ColorField({ value, onChange, idPrefix }) {
  return (
    <div className="color-field">
      <div className="color-presets" role="radiogroup" aria-label="Preset colours">
        {COLOR_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            role="radio"
            aria-checked={value.toLowerCase() === preset}
            aria-label={`Colour ${preset}`}
            className={`color-swatch${value.toLowerCase() === preset ? ' selected' : ''}`}
            style={{ '--swatch': preset }}
            onClick={() => onChange(preset)}
          />
        ))}
      </div>
      <label className="color-custom" htmlFor={`${idPrefix}-color`} title="Custom colour">
        <input
          id={`${idPrefix}-color`}
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <span className="visually-hidden">Custom colour</span>
      </label>
    </div>
  );
}

function CategoryRow({ category, usage, categories, onUpdate, onRequestDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(category);
  const [error, setError] = useState(null);

  const startEdit = () => {
    setDraft(category);
    setError(null);
    setEditing(true);
  };

  const save = (event) => {
    event.preventDefault();
    const problem = validateCategory(draft, categories, category.id);
    if (problem) {
      setError(problem);
      return;
    }
    onUpdate({ ...category, name: draft.name.trim(), color: draft.color });
    setEditing(false);
  };

  if (editing) {
    return (
      <li className="category-row editing">
        <form className="category-edit-form" onSubmit={save} noValidate>
          <div className="field">
            <label className="field-label" htmlFor={`edit-${category.id}-name`}>Name</label>
            <input
              id={`edit-${category.id}-name`}
              className={`input${error ? ' invalid' : ''}`}
              value={draft.name}
              maxLength={CATEGORY_NAME_MAX_LENGTH}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              autoFocus
            />
          </div>
          <div className="field">
            <span className="field-label">Colour</span>
            <ColorField
              value={draft.color}
              onChange={(color) => setDraft({ ...draft, color })}
              idPrefix={`edit-${category.id}`}
            />
          </div>
          {error && <p className="field-error">{error}</p>}
          <div className="category-edit-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              <Icon name="check" />
              Save
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="category-row">
      <span className="category-swatch" style={{ '--swatch': category.color }} aria-hidden="true" />
      <div className="category-info">
        <span className="category-name">{category.name}</span>
        <span className="category-usage">
          {usage.count === 0
            ? 'Not used yet'
            : `${usage.count} expense${usage.count === 1 ? '' : 's'} · ${formatCurrency(usage.total)}`}
        </span>
      </div>
      <div className="category-actions">
        <button type="button" className="icon-btn" onClick={startEdit} aria-label={`Edit ${category.name}`}>
          <Icon name="edit" />
        </button>
        <button
          type="button"
          className="icon-btn danger"
          onClick={() => onRequestDelete(category)}
          aria-label={`Delete ${category.name}`}
        >
          <Icon name="trash" />
        </button>
      </div>
    </li>
  );
}

export default function CategoryManager({ categories, expenses, onAdd, onUpdate, onDelete }) {
  const [newCategory, setNewCategory] = useState({ name: '', color: COLOR_PRESETS[0] });
  const [addError, setAddError] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [reassignTo, setReassignTo] = useState('');

  const usageById = useMemo(() => {
    const usage = {};
    expenses.forEach((e) => {
      usage[e.category] = usage[e.category] || { count: 0, total: 0 };
      usage[e.category].count += 1;
      usage[e.category].total += e.amount;
    });
    return usage;
  }, [expenses]);

  const getUsage = (id) => usageById[id] || { count: 0, total: 0 };

  const handleAdd = (event) => {
    event.preventDefault();
    const problem = validateCategory(newCategory, categories);
    if (problem) {
      setAddError(problem);
      return;
    }
    onAdd({ id: createId(), name: newCategory.name.trim(), color: newCategory.color });
    // Suggest the next unused preset colour for the following category.
    const used = new Set([...categories.map((c) => c.color.toLowerCase()), newCategory.color]);
    setNewCategory({ name: '', color: COLOR_PRESETS.find((c) => !used.has(c)) || COLOR_PRESETS[0] });
    setAddError(null);
  };

  const requestDelete = (category) => {
    setPendingDelete(category);
    setReassignTo('');
  };

  const confirmDelete = () => {
    const inUse = getUsage(pendingDelete.id).count > 0;
    if (inUse && !reassignTo) return;
    onDelete(pendingDelete.id, inUse ? reassignTo : null);
    setPendingDelete(null);
  };

  const pendingUsage = pendingDelete ? getUsage(pendingDelete.id) : null;
  const reassignOptions = pendingDelete ? categories.filter((c) => c.id !== pendingDelete.id) : [];

  return (
    <div className="category-manager">
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">New category</h2>
            <p className="card-subtitle">Give it a name and a colour to tag your expenses.</p>
          </div>
        </div>
        <form className="card-body category-add-form" onSubmit={handleAdd} noValidate>
          <div className="field">
            <label className="field-label" htmlFor="new-category-name">
              <span>Name</span>
              <span className="field-hint">
                {newCategory.name.length}/{CATEGORY_NAME_MAX_LENGTH}
              </span>
            </label>
            <input
              id="new-category-name"
              className={`input${addError ? ' invalid' : ''}`}
              placeholder="e.g. Health, Travel, Groceries"
              value={newCategory.name}
              maxLength={CATEGORY_NAME_MAX_LENGTH}
              onChange={(e) => {
                setNewCategory({ ...newCategory, name: e.target.value });
                if (addError) setAddError(null);
              }}
            />
          </div>
          <div className="field">
            <span className="field-label">Colour</span>
            <ColorField
              value={newCategory.color}
              onChange={(color) => setNewCategory({ ...newCategory, color })}
              idPrefix="new-category"
            />
          </div>
          {addError && <p className="field-error">{addError}</p>}
          <div>
            <button type="submit" className="btn btn-primary">
              <Icon name="plus" />
              Add category
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Your categories</h2>
            <p className="card-subtitle">
              {categories.length} categor{categories.length === 1 ? 'y' : 'ies'}. Categories in use can
              be deleted after moving their expenses.
            </p>
          </div>
        </div>
        {categories.length === 0 ? (
          <EmptyState
            icon="tag"
            title="No categories"
            message="Create a category above to start tagging your expenses."
            compact
          />
        ) : (
          <ul className="category-list">
            {categories.map((category) => (
              <CategoryRow
                key={category.id}
                category={category}
                usage={getUsage(category.id)}
                categories={categories}
                onUpdate={onUpdate}
                onRequestDelete={requestDelete}
              />
            ))}
          </ul>
        )}
      </section>

      {pendingDelete && pendingUsage.count === 0 && (
        <ConfirmDialog
          title={`Delete “${pendingDelete.name}”?`}
          message="This category isn't used by any expense. This can't be undone."
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      {pendingDelete && pendingUsage.count > 0 && (
        <ConfirmDialog
          title={`“${pendingDelete.name}” is in use`}
          message={`${pendingUsage.count} expense${pendingUsage.count === 1 ? ' uses' : 's use'} this category. Move ${pendingUsage.count === 1 ? 'it' : 'them'} to another category to delete it.`}
          confirmLabel="Move & delete"
          confirmDisabled={!reassignTo}
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        >
          {reassignOptions.length === 0 ? (
            <p className="reassign-warning">
              <Icon name="alert" />
              Create another category first, then you can move these expenses into it.
            </p>
          ) : (
            <div className="field">
              <label className="field-label" htmlFor="reassign-select">Move expenses to</label>
              <select
                id="reassign-select"
                className="input"
                value={reassignTo}
                onChange={(e) => setReassignTo(e.target.value)}
              >
                <option value="" disabled>Choose a category…</option>
                {reassignOptions.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          )}
        </ConfirmDialog>
      )}
    </div>
  );
}
