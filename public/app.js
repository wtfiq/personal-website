const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Header: a line under it once the page scrolls, and the phone menu.
const top_ = $('.top'), menu = $('.menu'), burger = $('.burger');
const onScroll = () => top_.classList.toggle('stuck', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const setMenu = open => {
  // The menu covers the page from the top, so it starts below the header.
  if (open) menu.style.top = top_.getBoundingClientRect().bottom + 'px';
  menu.classList.toggle('open', open);
  document.body.classList.toggle('locked', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
burger.onclick = () => setMenu(!menu.classList.contains('open'));
menu.addEventListener('click', e => e.target.closest('a') && setMenu(false));
addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
});
matchMedia('(min-width:761px)').addEventListener('change', () => setMenu(false));

// Clock: shows the time where you are, not where the visitor is.
const clock = $('.clock');
const tick = () => {
  const time = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit', minute: '2-digit', timeZone: clock.dataset.zone, timeZoneName: 'short',
  }).format(new Date());
  clock.textContent = `${clock.dataset.city} · ${time}`;
};
tick();
setInterval(tick, 10000);

// Motion is skipped for people who ask for less of it, and on very short screens.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const motion = !calm.matches && innerHeight >= 560 && CSS.supports('mask-image', 'linear-gradient(#000,#000)');
document.documentElement.classList.toggle('motion', motion);
calm.addEventListener('change', () => location.reload());
const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

// Follows the scroll position smoothly: read() gives the target, draw() shows it.
const follow = (read, draw) => {
  let at = read(), running = false;
  const step = () => {
    const to = read();
    at += (to - at) * 0.16;
    if (Math.abs(to - at) < 0.0008) at = to;
    draw(at);
    running = at !== to;
    if (running) requestAnimationFrame(step);
  };
  const start = () => { if (!running) { running = true; requestAnimationFrame(step); } };
  addEventListener('scroll', start, { passive: true });
  addEventListener('resize', start);
  addEventListener('load', start);
  draw(at);
};
// How far a pinned section has been scrolled, from 0 to 1. early starts it before it pins.
const progress = (section, early = 0) => () => {
  const box = section.getBoundingClientRect(), lead = innerHeight * early;
  return clamp((64 - box.top + lead) / (box.height - innerHeight + 64 + lead));
};

if (motion) {
  // Drawings gain colour the first time they come into view.
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); }
  }), { threshold: 0.6 });
  $$('.reveal').forEach(el => seen.observe(el));

  // Opening: light up each word and paint its part of the scene.
  const words = $$('.word'), parts = $$('.scene .colour');
  words.forEach((word, i) => setTimeout(() => {
    words.forEach(w => w.classList.toggle('on', w === word));
    parts[i].classList.add('on');
  }, 500 + i * 1700));
  if (words.length) setTimeout(() => words.forEach(w => w.classList.remove('on')), 500 + words.length * 1700);

  // The round picture shrinks into the header.
  const face = $('.face'), home = $('.me img');
  if (face) {
    document.documentElement.classList.add('flying');
    const place = () => {
      face.style.transform = '';
      const a = face.getBoundingClientRect(), b = home.getBoundingClientRect();
      const t = clamp(scrollY / Math.max(1, a.top + scrollY - 20));
      // Sideways first, then up, so it doesn't cross the name.
      const k = 1 - Math.pow(1 - t, 5);
      face.style.transform = `translate(${(b.left - a.left) * k}px,${(b.top - a.top) * t}px) scale(${1 + (b.width / a.width - 1) * k})`;
      // Once it arrives, the header's own picture takes over.
      face.style.visibility = t === 1 ? 'hidden' : '';
      home.style.visibility = t === 1 ? 'visible' : '';
    };
    addEventListener('scroll', place, { passive: true });
    addEventListener('resize', place);
    addEventListener('load', place);
    place();
  }

  // Projects: paint one drawing at a time and count its number up.
  const story = $('.story');
  if (story) {
    const rows = $$('.rows li', story), counts = rows.map(r => $('[data-count]', r));
    const final = counts.map(c => c?.textContent);
    follow(progress(story, 0.45), at => {
      const x = Math.min(at * rows.length, rows.length - 0.001), now = Math.floor(x);
      rows.forEach((row, i) => {
        const p = i < now ? 1 : i > now ? 0 : clamp((x - i) * 1.5);
        row.classList.toggle('now', i === now);
        row.style.setProperty('--p', p.toFixed(3));
        if (counts[i]) counts[i].textContent = p === 1 ? final[i]
          : Math.round(counts[i].dataset.count * p).toLocaleString('en') + final[i].replace(/[\d,]/g, '');
      });
    });
  }

  // Journey: move along the drawing, then pull back to show all of it (on wide screens).
  const journey = $('.journey');
  if (journey) {
    const view = $('.view', journey), long = $('.long', journey), stops = $$('.stops li', journey);
    follow(progress(journey, 0.12), at => {
      const w = view.clientWidth, h = view.clientHeight, natural = w / 5;
      const big = Math.max(1, h / natural);
      const pan = clamp((at - 0.14) / 0.66), back = w < 640 ? 0 : clamp((at - 0.84) / 0.14);
      const ease = back * back * (3 - 2 * back);
      const k = big + (1 - big) * ease;
      const x = -(big * w - w) * pan * (1 - ease), y = (h - natural * k) * (ease ? 0.5 : 0);
      long.style.transform = `translate(${x}px,${y}px) scale(${k})`;
      long.style.setProperty('--p', clamp(at / 0.8).toFixed(3));
      const now = Math.min(stops.length - 1, Math.floor(clamp(at / 0.8) * stops.length));
      stops.forEach((s, i) => s.classList.toggle('now', i === now));
    });
  }
}

// Career path: highlight the role being read and walk the figure to its platform.
const jobs = $$('.jobs article');
if (jobs.length) {
  const links = $$('.rail a'), plats = $$('.plat'), walker = $('.walker'), body = $('.walker .body');
  const spots = plats.map(p => $('.face-top', p).getAttribute('d').match(/-?\d+/g).map(Number)).map(d => [d[0], d[1] + 13]);
  const tones = jobs.map(j => getComputedStyle(j).getPropertyValue('--accent'));
  let now = -1, here = spots[0], walk = 0;
  const go = to => {
    cancelAnimationFrame(walk);
    if (!motion) { here = to; walker.setAttribute('transform', `translate(${to})`); return; }
    const from = here, start = performance.now();
    const step = t => {
      const k = clamp((t - start) / 650), e = k * k * (3 - 2 * k);
      here = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e];
      walker.setAttribute('transform', `translate(${here})`);
      body.setAttribute('transform', `translate(0 ${-Math.abs(Math.sin(k * Math.PI * 3)) * 9})`);
      if (k < 1) walk = requestAnimationFrame(step);
    };
    walk = requestAnimationFrame(step);
  };
  const read = () => {
    let next = 0;
    jobs.forEach((job, i) => { if (job.getBoundingClientRect().top < innerHeight * 0.4) next = i; });
    if (next === now) return;
    now = next;
    [links, plats, jobs].forEach(set => set.forEach((el, i) => el.style.setProperty('--accent', tones[i])));
    links.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    plats.forEach((p, i) => p.classList.toggle('on', i === now));
    jobs.forEach((j, i) => j.classList.toggle('now', i === now));
    go(spots[now]);
  };
  addEventListener('scroll', read, { passive: true });
  addEventListener('resize', read);
  read();
}

// Projects: filter by type, and show the first six until asked for more.
const grid = $('#projects');
if (grid) {
  const FIRST = 6;
  const cards = $$('.card', grid), buttons = $$('.filters button'), more = $('.more');
  let type = 'all', all = false;
  const show = () => {
    const match = cards.filter(c => type === 'all' || c.dataset.type.split(' ').includes(type));
    const visible = all ? match : match.slice(0, FIRST);
    cards.forEach(c => { c.hidden = !visible.includes(c); });
    buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.type === type));
    $('.count').textContent = `Showing ${visible.length} of ${match.length} projects`;
    more.hidden = visible.length === match.length;
    $('button', more).textContent = `Show all ${match.length}`;
  };
  buttons.forEach(b => { b.onclick = () => { type = b.dataset.type; all = false; show(); }; });
  $('button', more).onclick = () => {
    const next = cards.filter(c => !c.hidden).length;
    all = true;
    show();
    $('button', cards.filter(c => !c.hidden)[next])?.focus();
  };
  $('.filters').hidden = false;
  show();

  cards.forEach(card => {
    const box = $('dialog', card);
    if (!box) return;
    $('.open', card).onclick = () => { box.showModal(); document.body.classList.add('locked'); };
    $('.close', box).onclick = () => box.close();
    box.onclick = e => { if (e.target === box) box.close(); };
    box.addEventListener('close', () => document.body.classList.remove('locked'));
  });
}
