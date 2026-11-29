const themeStorageKey = 'form-archive:theme';
const themeSun = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l-2 2"/></svg>';
const themeMoon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M21 13a9 9 0 1 0-10-10 9 9 0 0 0 10 10Z"/></svg>';

export function mountThemeToggle(button, darkLabel) {
  const root = document.documentElement;
  button.setAttribute('aria-label', darkLabel);

  function applyTheme(theme) {
    const dark = theme === 'dark';
    root.dataset.theme = theme;
    button.setAttribute('aria-pressed', String(dark));
    button.innerHTML = dark ? themeSun : themeMoon;
  }

  button.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
    try { localStorage.setItem(themeStorageKey, theme); } catch { /* The URL also carries the choice. */ }
    const url = new URL(location.href);
    url.searchParams.set('theme', theme);
    try { history.replaceState(history.state, '', url); } catch { /* The current page still responds. */ }
    window.dispatchEvent(new CustomEvent('form-archive-theme', { detail: theme }));
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== themeStorageKey || !['light', 'dark'].includes(event.newValue)) return;
    applyTheme(event.newValue);
    const url = new URL(location.href);
    if (url.searchParams.has('theme')) {
      url.searchParams.set('theme', event.newValue);
      try { history.replaceState(history.state, '', url); } catch { /* The current page still responds. */ }
    }
  });

  applyTheme(root.dataset.theme);
}
