(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  const menu = $('.menu'), nav = $('.nav');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    $('b', menu).textContent = open ? 'Close' : 'Menu';
  };
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.top')) setMenu(false); });
  $('.top').addEventListener('focusout', e => {
    if (e.relatedTarget && !e.relatedTarget.closest('.top')) setMenu(false);
  });

  // Tabs: arrow keys, Home and End
  const tabs = $$('.tab'), panels = $$('.panel');
  const pick = (i, focus) => {
    tabs.forEach((t, n) => {
      t.setAttribute('aria-selected', n === i);
      t.tabIndex = n === i ? 0 : -1;
      panels[n].hidden = n !== i;
    });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(i));
    t.addEventListener('keydown', e => {
      const n = tabs.length;
      const to = { ArrowDown: (i + 1) % n, ArrowRight: (i + 1) % n, ArrowUp: (i + n - 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); pick(to, true); }
    });
  });
  pick(0);

  // Read more / show less
  $$('.more').forEach(b => {
    const box = document.getElementById(b.getAttribute('aria-controls'));
    box.classList.add('shut');
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open);
      box.classList.toggle('shut', !open);
      b.firstChild.textContent = open ? 'Show less' : b.dataset.label;
    });
  });

  // Moving tiles can be paused
  const tiles = $('.tiles'), pause = $('.pause');
  pause.addEventListener('click', () => {
    const off = tiles.classList.toggle('paused');
    pause.setAttribute('aria-label', off ? 'Play moving tiles' : 'Pause moving tiles');
  });

  // Copy email
  const copy = $('.copybtn'), said = $('#said');
  copy.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText('achin.3789@gmail.com'); } catch { ok = false; }
    copy.textContent = ok ? 'Copied' : 'Select to copy';
    said.textContent = ok ? 'Email address copied' : 'Copy is blocked here. Select the address to copy it.';
    setTimeout(() => { copy.textContent = 'Copy email'; }, 2000);
  });

  // Header border, timeline fill, current section
  const top = $('.top'), line = $('.line'), fill = $('.fill');
  const links = $$('.nav a[href^="#"]:not(.btn)');
  const spots = links.map(a => $(a.getAttribute('href')));
  let queued = false;
  const onScroll = () => {
    queued = false;
    top.classList.toggle('stuck', scrollY > 8);
    const r = line.getBoundingClientRect();
    fill.style.height = calm ? r.height - 18 + 'px' : Math.max(0, Math.min(r.height - 18, innerHeight * .6 - r.top - 18)) + 'px';
    let now = -1;
    spots.forEach((s, i) => {
      const b = s.getBoundingClientRect();
      if (b.top < innerHeight * .4 && b.bottom > innerHeight * .4) now = i;
    });
    links.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  onScroll();

  // Reveal once on entry
  if (!calm && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); seen.unobserve(e.target); }
    }), { rootMargin: '0px 0px -6% 0px' });
    $$('.rv').forEach(el => seen.observe(el));
  } else {
    $$('.rv').forEach(el => el.classList.add('in'));
  }
})();
