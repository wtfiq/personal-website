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

  // Journey: gain colour, stop by stop, as it scrolls into view. On phones it also moves sideways.
  const journey = $('.journey');
  if (journey) {
    const view = $('.view', journey), long = $('.long', journey), stops = $$('.stops li', journey);
    follow(() => clamp((innerHeight * 0.92 - view.getBoundingClientRect().top) / (innerHeight * 0.6)), at => {
      const w = view.clientWidth, big = Math.max(1, view.clientHeight / (w * 260 / 1200));
      long.style.transform = `translateX(${-(big - 1) * w * at}px) scale(${big})`;
      long.style.setProperty('--p', at.toFixed(3));
      const now = Math.min(stops.length - 1, Math.floor(at * stops.length));
      stops.forEach((s, i) => s.classList.toggle('now', i === now));
    });
  }
}

// Career path: highlight the role being read and walk the figure to its platform.
const jobs = $$('.jobs article');
if (jobs.length) {
  const links = $$('.rail a'), plats = $$('.plat'), walker = $('.walker'), body = $('.walker .body');
  const spots = plats.map(p => $('.face-top', p).getAttribute('d').match(/-?\d+/g).map(Number)).map(d => [d[0], d[1] + 13]);
  const tones = jobs.map(j => `var(--${j.classList[0]})`);
  let now = -1, here = spots[0], walk = 0, chosen = 0, until = 0;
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
    const box = $('.jobs').getBoundingClientRect(), tops = jobs.map(job => job.getBoundingClientRect().top);
    // Side by side, roles are stepped through by how far the section has been read.
    if (tops[0] === tops[1]) next = Math.min(jobs.length - 1, Math.floor(clamp((innerHeight * 0.25 - box.top) / box.height) * jobs.length));
    else tops.forEach((top, i) => { if (top < innerHeight * 0.4) next = i; });
    if (performance.now() < until) next = chosen;
    if (next === now) return;
    now = next;
    [links, plats, jobs].forEach(set => set.forEach((el, i) => el.style.setProperty('--accent', tones[i])));
    links.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    plats.forEach((p, i) => p.classList.toggle('on', i === now));
    jobs.forEach((j, i) => j.classList.toggle('now', i === now));
    go(spots[now]);
  };
  links.forEach((link, i) => link.addEventListener('click', () => { chosen = i; until = performance.now() + 1200; read(); }));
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

// The sky switch: the moon slides over the sun for dark mode, and away again for light.
{
  const root = document.documentElement;
  const sky = document.createElement('button');
  sky.className = 'sky';
  sky.type = 'button';
  sky.setAttribute('role', 'switch');
  sky.setAttribute('aria-label', 'Dark mode');
  sky.innerHTML = '<span class="track"></span><span class="night"></span><span class="sun"></span><span class="corona"></span><span class="moon"></span>';
  burger.before(sky);
  // On wide screens the switch sits at the end of the header, after the menu.
  const wide = matchMedia('(min-width:761px)');
  const seat = () => wide.matches ? menu.after(sky) : burger.before(sky);
  const light = () => top_.style.setProperty('--sun', `${sky.offsetLeft + sky.offsetWidth - sky.offsetHeight / 2}px`);
  wide.addEventListener('change', seat);
  addEventListener('resize', light);
  addEventListener('load', light);
  seat();
  light();

  const isDark = () => root.dataset.theme === 'dark';
  const show = theme => {
    root.dataset.theme = theme;
    sky.setAttribute('aria-checked', theme === 'dark');
    sky.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  };
  show(root.dataset.theme);

  // k is where the moon is: 0 beside the sun, 1 covering it.
  let k = isDark() ? 1 : 0, goal = k, slide = 0;
  const place = () => top_.style.setProperty('--k', k.toFixed(4));
  place();
  const moveTo = (to, time) => {
    cancelAnimationFrame(slide);
    goal = to;
    if (calm.matches) { k = to; place(); return; }
    const from = k, start = performance.now();
    const step = now => {
      const t = clamp((now - start) / time), e = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      k = from + (to - from) * e;
      place();
      if (t < 1) slide = requestAnimationFrame(step);
    };
    slide = requestAnimationFrame(step);
  };

  // Sparks: they spiral out from the sun and cool from gold to violet. Run backwards, they return to it.
  let space = null, flight = 0;
  const LONG = 3400;
  const tones = [[255, 232, 160], [255, 176, 84], [255, 112, 92], [226, 96, 190], [140, 124, 255], [214, 220, 255]];
  const tone = t => {
    const p = clamp(t) * (tones.length - 1.001), i = Math.floor(p), f = p - i;
    return tones[i].map((c, n) => Math.round(c + (tones[i + 1][n] - c) * f));
  };
  const land = () => { cancelAnimationFrame(flight); space?.remove(); space = null; sky.style.setProperty('--flare', 0); };
  const fly = toDark => {
    land();
    space = document.createElement('canvas');
    space.className = 'space';
    const w = innerWidth, h = innerHeight, crisp = Math.min(2, devicePixelRatio), pen = space.getContext('2d');
    space.width = w * crisp;
    space.height = h * crisp;
    pen.scale(crisp, crisp);
    pen.lineCap = 'round';
    document.body.append(space);
    const far = Math.hypot(w, h);
    const sparks = Array.from({ length: Math.round(clamp(w * h / 800, 480, 1400)) }, () => ({
      angle: Math.random() * 6.283, born: Math.random() ** 1.4 * .34, reach: .1 + .95 * Math.random() ** .8,
      life: .5 + .16 * Math.random(), turn: 2 + .8 * Math.random(), size: .6 + 1.1 * Math.random(),
    }));
    const start = performance.now();
    const step = now => {
      const t = (now - start) / LONG;
      if (t >= 1) return land();
      const time = toDark ? t : 1 - t, box = sky.getBoundingClientRect(), r = box.height * .45;
      const x = box.right - box.height / 2, y = box.top + box.height / 2;
      sky.style.setProperty('--flare', (Math.sin(Math.PI * clamp((time - .16) / .6)) ** .7 || 0).toFixed(3));
      pen.clearRect(0, 0, w, h);
      // Dusk: warm near the sun, slate further out.
      const dusk = Math.sin(Math.PI * clamp((time - .06) / .42)) * .5;
      if (dusk > 0) {
        const wash = pen.createRadialGradient(x, y, 0, x, y, far * .8);
        wash.addColorStop(0, `rgba(236,150,92,${dusk})`);
        wash.addColorStop(.3, `rgba(132,98,122,${dusk * .8})`);
        wash.addColorStop(1, `rgba(62,66,104,${dusk * .8})`);
        pen.fillStyle = wash;
        pen.fillRect(0, 0, w, h);
      }
      const at = (s, a) => {
        const out = 1 - Math.exp(-2.6 * a), d = r + far * .95 * s.reach * out * a ** .35, n = s.angle + s.turn * out;
        return [x + Math.cos(n) * d, y + Math.sin(n) * d];
      };
      for (const s of sparks) {
        const a = (time - .1 - s.born) / s.life;
        if (a <= 0 || a >= 1) continue;
        const [x1, y1] = at(s, a), [x0, y0] = at(s, Math.max(0, a - .022 * (1.3 - a)));
        pen.strokeStyle = `rgba(${tone(a * 1.15)},${Math.min(1, a * 14) * (1 - a) ** .8})`;
        pen.lineWidth = s.size * (1.25 - .5 * a);
        pen.beginPath(); pen.moveTo(x0, y0); pen.lineTo(x1, y1); pen.stroke();
      }
      // Keep the sparks behind the switch.
      pen.save();
      pen.globalCompositeOperation = 'destination-out';
      pen.fillStyle = '#000';
      pen.beginPath(); pen.roundRect(box.left, box.top, box.width, box.height, box.height / 2); pen.fill();
      pen.restore();
      flight = requestAnimationFrame(step);
    };
    flight = requestAnimationFrame(step);
  };

  let turn = 0, next = isDark();
  const flip = () => {
    next = !next;
    const theme = next ? 'dark' : 'light';
    try { localStorage.setItem('theme', theme); } catch {}
    sky.setAttribute('aria-checked', next);
    clearTimeout(turn);
    if (calm.matches) { show(theme); moveTo(+next); return; }
    moveTo(+next, 900);
    fly(next);
    turn = setTimeout(async () => {
      if (!document.startViewTransition) return show(theme);
      const change = document.startViewTransition(() => { root.classList.add('turning'); show(theme); });
      try {
        await change.ready;
        root.animate({ opacity: [1, 0] }, { duration: 1000, easing: 'ease-in-out', fill: 'both', pseudoElement: '::view-transition-old(root)' });
        await change.finished;
      } catch {}
      root.classList.remove('turning');
    }, next ? 420 : 520);
  };

  // Tap it, press Enter or Space, or drag the moon across. Resting the mouse on it makes the moon lean over.
  let from = null, dragged = false;
  const settle = () => moveTo(+next, 350);
  sky.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !from && !space) moveTo(next ? .86 : .2, 450); });
  sky.addEventListener('pointerleave', () => { if (!from && goal !== +next) settle(); });
  sky.addEventListener('pointerdown', e => {
    if (e.button) return;
    from = [e.clientX, k];
    dragged = false;
    sky.setPointerCapture(e.pointerId);
  });
  sky.addEventListener('pointermove', e => {
    if (!from) return;
    const dx = e.clientX - from[0];
    if (!dragged && Math.abs(dx) < 4) return;
    dragged = true;
    cancelAnimationFrame(slide);
    k = clamp(from[1] + dx / (sky.offsetHeight * 1.2));
    place();
  });
  const letGo = e => {
    if (!from) return;
    from = null;
    if (!dragged) return;
    if (e.type === 'pointerup' && (k > .5) !== next) flip(); else settle();
  };
  sky.addEventListener('pointerup', letGo);
  sky.addEventListener('pointercancel', letGo);
  sky.addEventListener('click', () => { if (dragged) dragged = false; else flip(); });
}

// Tab icon: a mask drawn in glowing dots, with a scan line passing over it for a few seconds.
// favicon.png is the same mask fully lit. Browsers that can't change the icon keep showing that.
const icon = $('link[rel=icon]');
if (icon && !calm.matches) {
  // Left half of the mask, mirrored below. # is the mask, W is an eye.
  const half = ['...###', '..####', '.#####', '######', '######', '#W####', '#WW###', '#WWW##', '#WWWW#', '##WWW#', '.##W##', '.#####', '..####', '..####', '...###'];
  const still = icon.href, art = document.createElement('canvas'), pen = art.getContext('2d');
  art.width = art.height = 32;
  const loop = 2160, began = performance.now();
  const paint = setInterval(() => {
    const time = performance.now() - began;
    if (time > loop * 2.4) { clearInterval(paint); icon.type = 'image/png'; icon.href = still; return; }
    pen.clearRect(0, 0, 32, 32);
    pen.fillStyle = '#07080c';
    pen.beginPath(); pen.roundRect(0, 0, 32, 32, 6); pen.fill();
    half.forEach((row, y) => [...row, ...[...row].reverse()].forEach((dot, x) => {
      if (dot === '.') return;
      const glow = (1 - ((time / loop - y / 16) % 1 + 1) % 1) ** 1.6;
      pen.fillStyle = dot === 'W' ? `rgba(255,255,255,${.5 + .5 * glow})` : `rgba(255,48,58,${.2 + .8 * glow})`;
      pen.fillRect((x + 2) * 2, y * 2 + 1, 1.9, 1.9);
    }));
    icon.href = art.toDataURL();
  }, 90);
}
