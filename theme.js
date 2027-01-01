(() => {
  const STORAGE_KEY = 'theme';
  const COLORS = { light: '#f6f1e9', dark: '#0b0a09' };
  const PORTRAIT_WAIT_MS = 800;
  const root = document.documentElement;

  const readTheme = () => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  };

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLORS[theme]);
    document.querySelectorAll('.theme-toggle').forEach((button) => {
      const label = theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему';
      button.setAttribute('aria-label', label);
    });
  };

  const saveTheme = (theme) => {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      return;
    }
  };

  const switchTheme = async (theme) => {
    saveTheme(theme);
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reducedMotion) {
      applyTheme(theme);
      return;
    }
    const portraits = document.querySelectorAll(`.portrait-${theme}`);
    const portraitsReady = [...portraits].map((image) => {
      image.loading = 'eager';
      return image.decode().catch(() => {});
    });
    const timeout = new Promise((resolve) => setTimeout(resolve, PORTRAIT_WAIT_MS));
    await Promise.race([Promise.all(portraitsReady), timeout]);
    document.startViewTransition(() => applyTheme(theme));
  };

  applyTheme(readTheme());

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(root.dataset.theme);
    document.querySelectorAll('.theme-toggle').forEach((button) => {
      button.addEventListener('click', () => {
        switchTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
      });
    });
  });
})();
