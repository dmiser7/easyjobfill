import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'ejf.sidebar.collapsed';

const readStored = () => {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};

export const useSidebarCollapsed = () => {
  // Initialize false on the server so SSR markup is stable. Hydrate from
  // localStorage in an effect to avoid a hydration mismatch.
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const stored = readStored();
    if (stored) setCollapsed(true);
  }, []);

  const toggle = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // ignore quota / privacy mode failures
      }
      return next;
    });
  }, []);

  return { collapsed, toggle };
};
