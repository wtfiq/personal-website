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

// Career path: highlight the role being read and move the marker to it.
const jobs = $$('.jobs article');
if (jobs.length) {
  const links = $$('.rail a'), stops = $$('.rail .stop'), dot = $('.rail .dot');
  const follow = () => {
    let now = 0;
    jobs.forEach((job, i) => { if (job.getBoundingClientRect().top < innerHeight * 0.4) now = i; });
    links.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    const stop = stops[now];
    if (stop) dot.style.transform = `translate(${stop.getAttribute('cx')}px,${stop.getAttribute('cy')}px)`;
  };
  addEventListener('scroll', follow, { passive: true });
  addEventListener('resize', follow);
  follow();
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
