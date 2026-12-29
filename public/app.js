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

// The lamp: pull the string to switch between light and dark.
{
  const root = document.documentElement;
  const lamp = document.createElement('div');
  lamp.className = 'lamp';
  lamp.innerHTML = `<div class="hang"><div class="glow"></div><div class="hint">Pull me</div>
    <svg viewBox="0 0 84 190" aria-hidden="true"><g class="swing">
      <path class="wire" d="M42-400V34" stroke-width="2.5"/>
      <circle class="bulb" cx="42" cy="66" r="10"/>
      <path class="shade" d="M12 66a30 32 0 0 1 60 0z"/><path class="shade-dark" d="M48 34.700a30 32 0 0 1 24 31.300H56a50 50 0 0 0-8-31.300z"/>
      <rect class="cap" x="36" y="28" width="12" height="8" rx="2"/>
      <path class="rope"/><circle class="bead" r="6"/>
    </g></svg>
    <button type="button" role="switch" aria-label="Lamp: light mode" title="Pull the string"></button></div>`;
  document.body.append(lamp);
  const swing = $('.swing', lamp), rope = $('.rope', lamp), bead = $('.bead', lamp), grip = $('button', lamp);
  const START = [58, 66], REST = [58, 108], ENOUGH = 34, FAR = 84;

  const isLight = () => root.dataset.theme === 'light';
  const show = theme => { root.dataset.theme = theme; grip.setAttribute('aria-checked', theme === 'light'); };
  show(root.dataset.theme);
  const remember = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  try { if (localStorage.getItem('lamp-used')) lamp.classList.add('used'); } catch {}

  const flip = async () => {
    const theme = isLight() ? 'dark' : 'light', off = theme === 'dark';
    remember('theme', theme);
    remember('lamp-used', '1');
    lamp.classList.add('used');
    if (calm.matches || !document.startViewTransition) return show(theme);
    const b = $('.bulb', lamp).getBoundingClientRect();
    const x = b.left + b.width / 2, y = Math.max(0, b.top + b.height / 2);
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.toggle('going-dark', off);
    const change = document.startViewTransition(() => show(theme));
    try {
      await change.ready;
      const small = `circle(0px at ${x}px ${y}px)`, full = `circle(${far}px at ${x}px ${y}px)`;
      root.animate({ clipPath: off ? [full, small] : [small, full] }, {
        duration: 650, easing: off ? 'cubic-bezier(.5,0,.3,1)' : 'cubic-bezier(.3,0,.3,1)', fill: 'both',
        pseudoElement: `::view-transition-${off ? 'old' : 'new'}(root)`,
      });
      await change.finished;
    } catch {}
    root.classList.remove('going-dark');
  };

  // A small spring simulation: x and y are how far the bead is from rest, a is the lamp's tilt.
  let x = 0, y = 0, a = 0, vx = 0, vy = 0, va = 0, held = false, frame = 0, last = 0;
  const draw = () => {
    const bx = REST[0] + x, by = REST[1] + y;
    const slack = held ? 0 : Math.min(8, Math.abs(vy) * 0.01) * Math.sign(x || 1);
    rope.setAttribute('d', `M${START}Q${(START[0] + bx) / 2 + slack} ${(START[1] + by) / 2} ${bx} ${by}`);
    bead.setAttribute('cx', bx);
    bead.setAttribute('cy', by);
    swing.setAttribute('transform', `rotate(${a} 42 0)`);
    grip.style.transform = `translate(${x - a}px,${y}px)`;
  };
  const step = now => {
    let left = Math.min(0.04, (now - last) / 1000);
    last = now;
    for (; left > 0; left -= 0.004) {
      if (!held) {
        vx += (-160 * x - 5 * vx) * 0.004; x += vx * 0.004;
        vy += (-520 * y - 13 * vy) * 0.004; y += vy * 0.004;
      }
      const lean = held ? -x * 0.12 : 0;
      va += (70 * (lean - a) - 2.4 * va) * 0.004; a += va * 0.004;
    }
    draw();
    const still = !held && Math.abs(x) + Math.abs(y) + Math.abs(a) < 0.05 && Math.abs(vx) + Math.abs(vy) + Math.abs(va) < 0.5;
    if (still) { x = y = a = vx = vy = va = 0; draw(); frame = 0; } else frame = requestAnimationFrame(step);
  };
  const wake = () => { if (!frame && !calm.matches) { last = performance.now(); frame = requestAnimationFrame(step); } };
  const release = pulled => {
    held = false;
    if (calm.matches) { x = y = 0; draw(); }
    else { va += pulled ? (x < 0 ? -55 : 55) : 0; wake(); }
    if (pulled) flip();
  };

  let from = null, dragged = false, pulling = false;
  grip.addEventListener('pointerdown', e => {
    if (e.button || pulling) return;
    from = [e.clientX, e.clientY];
    dragged = false;
    grip.setPointerCapture(e.pointerId);
  });
  grip.addEventListener('pointermove', e => {
    if (!from) return;
    const dx = e.clientX - from[0], dy = e.clientY - from[1];
    if (!dragged && Math.hypot(dx, dy) < 5) return;
    dragged = held = true;
    // The string gives easily at first, then resists.
    y = FAR * (1 - Math.exp(-Math.max(0, dy) / FAR));
    x = 34 * Math.tanh(dx / 60);
    vx = vy = 0;
    if (calm.matches) draw(); else wake();
  });
  const letGo = e => {
    if (!from) return;
    from = null;
    if (dragged) release(e.type === 'pointerup' && y > ENOUGH);
  };
  grip.addEventListener('pointerup', letGo);
  grip.addEventListener('pointercancel', letGo);
  // A tap, or Enter or Space, pulls the string for you.
  grip.addEventListener('click', () => {
    if (dragged) { dragged = false; return; }
    if (pulling) return;
    if (calm.matches) { flip(); return; }
    pulling = held = true;
    const start = performance.now();
    const tug = now => {
      const k = Math.min(1, (now - start) / 220);
      y = 46 * k * k * (3 - 2 * k);
      wake();
      if (k < 1) requestAnimationFrame(tug); else { pulling = false; release(true); }
    };
    requestAnimationFrame(tug);
  });

  // Further down the page the lamp tucks up, leaving the end of the string to pull.
  const tuck = () => {
    lamp.style.setProperty('--header', `${top_.offsetHeight - 1}px`);
    lamp.classList.toggle('up', scrollY > 90);
  };
  addEventListener('scroll', tuck, { passive: true });
  addEventListener('resize', tuck);
  tuck();
  draw();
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
