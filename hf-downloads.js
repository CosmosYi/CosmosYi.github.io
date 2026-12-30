(() => {
  const badges = [...document.querySelectorAll('.hf-downloads[data-repos]')];
  if (!badges.length) return;
  const zh = document.documentElement.lang.startsWith('zh');
  const ttl = 60 * 60 * 1000;
  const cacheKey = badge => 'hf-all-time-v1:' + badge.dataset.repos;
  const valid = n => Number.isSafeInteger(n) && n >= 0;

  function display(badge, total, time, source) {
    const value = total.toLocaleString('en-US');
    const label = zh ? 'Hugging Face 累计下载 ' + value + ' 次' : value + ' all-time Hugging Face downloads';
    const date = new Date(time).toLocaleString(document.documentElement.lang,
      {dateStyle:'medium', timeStyle:'short'});
    badge.querySelector('.hf-count').textContent = value;
    badge.title = [label, badge.dataset.scope, date].join(' · ');
    badge.setAttribute('aria-label', badge.title);
    badge.dataset.loaded = source;
  }

  // The API's "downloads" field is a rolling 30-day value. Request only the lifetime field.
  async function request(path) {
    const url = new URL(path, 'https://huggingface.co/api/');
    url.searchParams.set('expand[]', 'downloadsAllTime');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(url, {credentials:'omit',referrerPolicy:'no-referrer',
        signal:controller.signal,cache:'no-cache'});
      if (!response.ok) throw new Error('Hugging Face ' + response.status);
      const data = await response.json();
      const rows = Array.isArray(data) ? data : [data];
      return new Map(rows.map(row => [row.id, row.downloadsAllTime]));
    } finally {
      clearTimeout(timeout);
    }
  }

  // Share one model-list request across both OpenETA papers. Only count listed IDs.
  function refresh() {
    const requests = new Map();
    async function count(repo) {
      const [type, author, name] = repo.split('/');
      const path = type === 'datasets' ? repo : 'models?author=' + encodeURIComponent(author)
        + (author === 'OpenMOSS-Team' ? '&search=ETA' : '');
      if (!requests.has(path)) requests.set(path, request(path));
      const rows = await requests.get(path);
      return rows.get(author + '/' + name);
    }
    for (const badge of badges) {
      try {
        const cached = JSON.parse(localStorage.getItem(cacheKey(badge)));
        if (cached && valid(cached.total) && valid(cached.time) &&
            cached.time >= Date.parse(badge.dataset.snapshot) && cached.time <= Date.now()) {
          display(badge,cached.total,cached.time,'cache');
          if (Date.now() - cached.time < ttl) continue;
        }
      } catch { /* Private browsing may disable storage. */ }
      Promise.all(badge.dataset.repos.split(' ').map(count)).then(counts => {
        // An incomplete list or an API error must never replace a verified total.
        if (!counts.every(valid)) return;
        const total = counts.reduce((a,b) => a+b,0);
        if (!valid(total)) return;
        const time = Date.now();
        display(badge,total,time,'live');
        try { localStorage.setItem(cacheKey(badge),JSON.stringify({total,time})); } catch {}
      }).catch(() => { /* Keep the previous complete value. */ });
    }
  }

  badges.forEach(badge => {badge.dataset.loaded = 'snapshot';});
  let timer;
  function schedule() {
    clearTimeout(timer);
    if (document.hidden) return;
    refresh();
    timer = setTimeout(schedule, ttl);
  }
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('online',schedule);
  schedule();
})();
