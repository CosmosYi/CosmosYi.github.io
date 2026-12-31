(() => {
  const nav = document.querySelector('#navbar');
  const home = nav.querySelector('.nav-home');
  const links = [...nav.querySelectorAll('.site-jump')].map(link => ({
    link, section: document.querySelector(link.hash)
  }));
  let active;

  function updateNavigation() {
    const total = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const position = Math.min(1, Math.max(0, scrollY / total));
    const current = links.find(({ link, section }) => {
      if (!link.offsetWidth || !section) return false;
      const bounds = section.getBoundingClientRect();
      return bounds.top <= 105 && bounds.bottom > 105;
    })?.link || home;

    nav.style.setProperty('--read-progress', position);
    if (active === current) return;
    active?.removeAttribute('aria-current');
    if (current !== home) home.removeAttribute('aria-current');
    current.setAttribute('aria-current', current === home ? 'page' : 'location');
    active = current;
  }

  addEventListener('scroll', updateNavigation, { passive: true });
  addEventListener('resize', updateNavigation);
  new ResizeObserver(updateNavigation).observe(document.body);
  updateNavigation();
})();
