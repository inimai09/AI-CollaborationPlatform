import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const ThemeContext = createContext(null);

const THEME_STORAGE_KEY = 'devcollab_theme';

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [transitionState, setTransitionState] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback((event) => {
    const x = event?.clientX ?? window.innerWidth - 60;
    const y = event?.clientY ?? 32;

    const sparkles = Array.from({ length: 14 }, (_, idx) => ({
      id: `${Date.now()}-${idx}`,
      left: `${Math.min(95, Math.max(5, (x / window.innerWidth) * 100 + (Math.random() * 50 - 25)))}%`,
      top: `${Math.min(95, Math.max(5, (y / window.innerHeight) * 100 + (Math.random() * 45 - 10)))}%`,
      delay: `${(idx * 0.06).toFixed(2)}s`,
    }));

    setTransitionState({ x, y, sparkles });
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

    setTimeout(() => {
      setTransitionState(null);
    }, 1800);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
      {transitionState && (
        <div className="theme-transition-overlay" aria-hidden="true">
          <div
            className="theme-light-spread"
            style={{ left: `${transitionState.x}px`, top: `${transitionState.y}px` }}
          />
          {transitionState.sparkles.map((s) => (
            <span
              key={s.id}
              className="theme-sparkle"
              style={{
                left: s.left,
                top: s.top,
                animationDelay: s.delay,
              }}
            />
          ))}
        </div>
      )}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
