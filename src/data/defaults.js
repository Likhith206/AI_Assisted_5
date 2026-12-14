// Seed categories. Colours follow a colour-blind-validated categorical order.
export const DEFAULT_CATEGORIES = [
  { id: 'cat-food', name: 'Food', color: '#257de0' },
  { id: 'cat-transport', name: 'Transport', color: '#f47230' },
  { id: 'cat-bills', name: 'Bills', color: '#00b894' },
  { id: 'cat-shopping', name: 'Shopping', color: '#f2a600' },
  { id: 'cat-entertainment', name: 'Entertainment', color: '#ee7fac' },
  { id: 'cat-other', name: 'Other', color: '#6a4ce2' },
];

// Quick-pick swatches offered when creating/editing a category.
export const COLOR_PRESETS = [
  '#257de0', '#f47230', '#00b894', '#f2a600',
  '#ee7fac', '#008a17', '#6a4ce2', '#ec4647',
  '#0891b2', '#64748b',
];

export const NOTE_MAX_LENGTH = 120;
export const CATEGORY_NAME_MAX_LENGTH = 24;

export const STORAGE_KEYS = {
  expenses: 'spendwise.expenses',
  categories: 'spendwise.categories',
};
