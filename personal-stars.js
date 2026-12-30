// The first paint works offline. Refresh the counts from the public GitHub API
// on page load and every five minutes while the page is visible.
(() => {
  const interval = 5 * 60 * 1000;
  const badges = [...document.querySelectorAll('a.repo-stars[data-repo]')];
  const isChinese = document.documentElement.lang.startsWith('zh');
  let nextCheck = 0;

  function show(badge, count, timestamp, source) {
    const name = badge.dataset.repo.split('/')[1];
    const date = new Date(timestamp).toLocaleString(document.documentElement.lang,
      source === 'snapshot' ? {dateStyle:'medium'} : {dateStyle:'medium', timeStyle:'short'});
    const label = isChinese ? name + ' 的 GitHub 星标数为 ' + count : count + ' GitHub stars for ' + name;
    badge.querySelector('.stars-count').textContent = count.toLocaleString('en-US');
    badge.dataset.loaded = source;
    badge.title = label + (isChinese ? ' · 更新于 ' : ' · Updated ') + date;
    badge.setAttribute('aria-label', badge.title);
  }

  function restore(badge) {
    const timestamp = Date.parse(badge.dataset.snapshot);
    try {
      const saved = JSON.parse(localStorage.getItem('stars-v1:' + badge.dataset.repo));
      if (saved && Number.isSafeInteger(saved.count) && saved.count >= 0 &&
          saved.time > timestamp && saved.time <= Date.now()) {
        show(badge, saved.count, saved.time, 'cache');
        return;
      }
    } catch { /* Storage is optional in local previews. */ }
    show(badge, Number(badge.querySelector('.stars-count').textContent), timestamp, 'snapshot');
  }

  async function refresh(badge) {
    const repo = badge.dataset.repo;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch('https://api.github.com/repos/' + repo, {
        cache:'no-cache', credentials:'omit', signal:controller.signal
      });
      if (!response.ok) {
        if (response.status === 403 || response.status === 429) {
          const reset = Number(response.headers.get('x-ratelimit-reset')) || 0;
          const retry = Number(response.headers.get('retry-after')) || 0;
          nextCheck = Math.max(nextCheck, reset * 1000 + 1000, Date.now() + retry * 1000);
        }
        return;
      }
      const {stargazers_count:count} = await response.json();
      if (!Number.isSafeInteger(count) || count < 0) return;
      const time = Date.now();
      show(badge, count, time, 'live');
      localStorage.setItem('stars-v1:' + repo, JSON.stringify({time, count}));
    } catch { /* Keep the last verified count and its timestamp on failure. */ }
    finally { clearTimeout(timeout); }
  }

  let timer;
  function schedule() {
    clearTimeout(timer);
    if (document.hidden || !badges.length) return;
    const now = Date.now();
    if (now >= nextCheck) {
      nextCheck = now + interval;
      badges.forEach(refresh);
    }
    timer = setTimeout(schedule, nextCheck - now);
  }
  badges.forEach(restore);
  document.addEventListener('visibilitychange', schedule);
  window.addEventListener('online', schedule);
  schedule();
})();
