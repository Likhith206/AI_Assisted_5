import { useEffect, useRef, useState } from 'react';

function resolve(value) {
  return typeof value === 'function' ? value() : value;
}

/**
 * useState that is loaded from and persisted to localStorage as JSON.
 *
 * - Reads once on mount (lazy initializer), falling back to `initialValue`.
 * - `validate(parsed)` can reject corrupted/foreign data (falls back to initial).
 * - Writes only when the serialized value actually changed, so re-renders
 *   and identical state updates never touch storage.
 */
export default function useLocalStorage(key, initialValue, validate) {
  const lastWritten = useRef(null);

  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (!validate || validate(parsed)) {
          lastWritten.current = raw;
          return parsed;
        }
      }
    } catch (error) {
      console.warn(`useLocalStorage: could not read "${key}"`, error);
    }
    return resolve(initialValue);
  });

  useEffect(() => {
    try {
      const serialized = JSON.stringify(value);
      if (serialized === lastWritten.current) return;
      window.localStorage.setItem(key, serialized);
      lastWritten.current = serialized;
    } catch (error) {
      console.warn(`useLocalStorage: could not write "${key}"`, error);
    }
  }, [key, value]);

  return [value, setValue];
}
