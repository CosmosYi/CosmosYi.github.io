// Reuse the existing publication controls for topic links and language changes.
(() => {
  const section = document.querySelector('#publications');
  const papers = section.querySelector('.publications-list');
  const otherLanguage = document.querySelector('.language-switch');
  const alternate = otherLanguage.getAttribute('href');
  const controls = new Map([...section.querySelectorAll('[data-publication-view]')].map(
    el => [el.dataset.publicationView, el]));
  papers.id = 'publication-list';
  // Move the original cards so keyboard navigation matches the visible order.
  const defaultOrder = [...papers.children];
  const etaPapers = defaultOrder.filter(card => card.id === 'openeta' || card.id === 'openeta-rl');
  let etaFirst = false;
  let applying = false;
  for (const [key, button] of controls) {
    button.setAttribute('aria-controls', papers.id);
    button.addEventListener('click', () => {
      if (etaFirst !== (key === 'agents')) {
        etaFirst = key === 'agents';
        if (etaFirst) papers.prepend(...etaPapers);
        else papers.replaceChildren(...defaultOrder);
      }
      const hash = key === 'selected' ? '#publications' : '#' + key;
      otherLanguage.href = alternate + (key === 'selected' ? '' : hash);
      if (!applying && location.hash !== hash) history.replaceState(null, '', hash);
    });
  }
  function navigate() {
    const key = location.hash.slice(1);
    const target = document.getElementById(key);
    const topic = controls.get(key);
    if (!topic && key !== 'publications' && !target?.matches('.publication-container')) return;
    applying = true;
    if (topic || key === 'publications' || target?.hidden) (topic || controls.get('selected')).click();
    applying = false;
    (topic ? section : target).scrollIntoView({block:'start',behavior:'instant'});
  }
  addEventListener('hashchange', navigate);
  if (location.hash) {
    navigate();
    if (document.readyState !== 'complete') addEventListener('load',navigate,{once:true});
  }
  const expandNews = document.querySelector('.expand-news');
  if (expandNews) {
    const items = document.getElementById(expandNews.getAttribute('aria-controls'));
    const entries = [...items.children].slice(Number(items.dataset.limit || 3));
    function toggle(full) {
      for (const item of entries) item.hidden = !full;
      expandNews.textContent = full ? expandNews.dataset.less : expandNews.dataset.more;
      expandNews.setAttribute('aria-expanded', String(full));
    }
    expandNews.hidden = !entries.length;
    toggle(false);
    expandNews.addEventListener('click', () => toggle(expandNews.getAttribute('aria-expanded') !== 'true'));
  }
})();
