(() => {
  const root = document.documentElement;
  const key = 'changyi-home-theme';
  // Only a visitor's own choice can enable dark mode.
  let dark = false;
  try { dark = localStorage.getItem(key) === 'dark'; } catch {}
  let button;
  function apply() {
    root.dataset.theme = dark ? 'dark' : 'light';
    if (!button) return;
    button.setAttribute('aria-pressed', String(dark));
    button.title = root.lang === 'zh-CN' ? (dark ? '切换到浅色模式' : '切换到深色模式') :
      (dark ? 'Switch to light mode' : 'Switch to dark mode');
  }
  apply();
  const url = new URL(location.href);
  if (url.searchParams.has('theme')) {
    url.searchParams.delete('theme');
    history.replaceState(history.state, '', url);
  }
  document.addEventListener('DOMContentLoaded', () => {
    button = document.querySelector('.theme-switch');
    button.hidden = false;
    apply();
    button.addEventListener('click', () => {
      dark = !dark;
      apply();
      try { localStorage.setItem(key, root.dataset.theme); } catch {}
    });
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      dark = event.newValue === 'dark';
      apply();
    }
  });
})();
