(() => {
  const preferences = new URLSearchParams(location.search);
  let theme = preferences.get('theme');
  if (theme !== 'light' && theme !== 'dark') {
    try { theme = localStorage.getItem('form-archive:theme'); } catch { /* Private storage may be disabled. */ }
  }
  if (theme !== 'light' && theme !== 'dark') {
    theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = theme;
})();
