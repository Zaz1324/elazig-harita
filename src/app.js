import { PLACES, HISTORY } from './places.js';
import { MOTIFS_PAGE, buildMotifs } from './motifs.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else if (k === 'html') n.innerHTML = v;
    else n.setAttribute(k, v);
  }
  n.append(...kids.flat().filter(k => k != null));
  return n;
};
const BACK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';

let credits = {};
let map = null;
let current = null;
const loader = $('.loader');
const veil = $('.veil');
const hotspotLayer = $('.hotspots');
const chrome = [$('.masthead'), $('.map-help'), hotspotLayer];

function photo(file, cls = '') {
  const c = credits[file];
  const cap = c ? `${c.description_tr}` : '';
  return el('figure', { class: cls },
    el('img', { src: `assets/photos/${file}`, alt: cap, loading: 'lazy', decoding: 'async' }),
    el('figcaption', {}, cap));
}

// ---------- pages ----------
function topbar(where) {
  const back = el('button', { class: 'back', type: 'button', html: `${BACK_ICON}<span>Haritaya dön</span>` });
  back.addEventListener('click', () => { location.hash = ''; });
  return el('div', { class: 'topbar' }, back, el('span', { class: 'where' }, where));
}

function nextLinks() {
  return el('nav', { class: 'next', 'aria-label': 'Diğer yerler' },
    PLACES.filter(p => p.id !== current).map(p => el('a', { href: `#/${p.id}` }, p.name)));
}

function buildHistory(place) {
  const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  // desktop: one framed plate beside the text, swapped as chapters scroll by
  const plate = el('div', { class: 'plate', 'aria-hidden': 'true' });
  const plates = {};
  for (const s of HISTORY.sections) for (const c of s.chapters) {
    if (c.photo && credits[c.photo] && !plates[c.photo]) plate.append(plates[c.photo] = photo(c.photo));
  }

  const links = HISTORY.sections.map((s, i) => el('a', { href: `#tarih-${s.id}`, 'data-s': s.id }, el('span', { class: 'num' }, roman[i]), s.title));
  const index = el('nav', { class: 'hist-index', 'aria-label': 'Bölümler' }, links);
  index.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    e.preventDefault(); // keep the #/tarihce route
    page.querySelector(a.getAttribute('href'))?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  });

  const chapters = [];
  let lastPhoto = '';
  const sections = HISTORY.sections.map((s, i) => el('section', { class: 'hist-section', id: `tarih-${s.id}`, 'data-s': s.id },
    el('header', { class: 'hist-section-head' }, el('span', { class: 'num' }, roman[i]), el('h3', {}, s.title)),
    s.chapters.map(c => {
      // a chapter without its own photo keeps the previous plate
      if (c.photo && credits[c.photo]) lastPhoto = c.photo;
      const node = el('article', { class: 'chapter', 'data-photo': lastPhoto },
        el('span', { class: 'era' }, c.era),
        el('h4', {}, c.title),
        c.photo && credits[c.photo] ? photo(c.photo, 'inline-fig') : null,
        el('div', { class: 'prose' }, c.paragraphs.map(p => el('p', {}, p))));
      chapters.push(node);
      return node;
    })));

  const sheet = el('div', { class: 'sheet' },
    el('header', { class: 'title-block' },
      el('h2', {}, HISTORY.title), el('p', { class: 'lede' }, HISTORY.lede), el('span', { class: 'ornament' })),
    index,
    el('div', { class: 'hist-body' }, plate, el('div', { class: 'hist-text' }, sections, nextLinks())));

  const page = el('article', { class: 'page history', id: `page-${place.id}`, 'aria-label': HISTORY.title, tabindex: '-1' },
    topbar('Elazığ - Merkez'), sheet);

  const show = file => {
    if (!plates[file]) return;
    for (const [f, fig] of Object.entries(plates)) fig.classList.toggle('on', f === file);
  };
  show(HISTORY.sections[0].chapters[0].photo);
  const io = new IntersectionObserver(es => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      show(e.target.dataset.photo);
      const sid = e.target.closest('.hist-section').dataset.s;
      for (const a of links) {
        a.classList.toggle('on', a.dataset.s === sid);
        // narrow screens scroll the index sideways; keep the active item in view
        if (a.dataset.s === sid && index.scrollWidth > index.clientWidth) index.scrollTo({ left: a.offsetLeft - (index.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
      }
    }
  }, { root: page, rootMargin: '-40% 0px -55% 0px' });
  chapters.forEach(c => io.observe(c));
  return page;
}

function glassCard(title, summary, body, side) {
  const id = `card-${Math.random().toString(36).slice(2, 8)}`;
  const head = el('button', { class: 'card-head', type: 'button', 'aria-expanded': 'false', 'aria-controls': id },
    el('span', { class: 'card-title' }, title), el('span', { class: 'card-summary' }, summary),
    el('span', { class: 'card-toggle', 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 5v14M5 12h14"/></svg>' }));
  const card = el('section', { class: `glass ${side}` }, head, el('div', { class: 'card-body', id }, el('div', { class: 'card-inner' }, body)));
  head.addEventListener('click', () => {
    const open = !card.classList.contains('open');
    for (const c of card.closest('.place-view').querySelectorAll('.glass.open')) {
      c.classList.remove('open');
      $('.card-head', c).setAttribute('aria-expanded', 'false');
    }
    card.classList.toggle('open', open);
    head.setAttribute('aria-expanded', String(open));
  });
  return card;
}

function buildPlace(place) {
  if (place.embed) return buildEmbed(place);
  const files = place.photos.filter(f => credits[f]);
  const first = place.paragraphs[0]?.split(/(?<=\.)\s/)[0] ?? '';
  const left = el('div', { class: 'cards left' },
    glassCard('Hakkında', first, el('div', { class: 'prose' }, place.paragraphs.map(p => el('p', {}, p))), 'left'),
    glassCard('Künye', place.facts.slice(0, 2).map(f => f[1]).join(' · '),
      el('dl', { class: 'facts' }, place.facts.map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, v)))), 'left'));
  const right = el('div', { class: 'cards right' },
    files.length ? glassCard('Görseller', `${files.length} fotoğraf`, el('div', { class: 'card-photos' }, files.map(f => photo(f))), 'right') : null,
    glassCard('Kaynaklar', `${place.sources.length} kaynak`, el('ol', { class: 'card-sources' }, place.sources.map(s => el('li', {}, el('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title))),
      files.length ? el('p', { class: 'card-credits' }, files.map(f => credits[f]).map(c => `${c.description_tr} ${c.author}, ${c.license}. `)) : null), 'right'));

  const canvas = el('canvas', { 'aria-label': `${place.name}, üç boyutlu model`, role: 'img' });
  const status = el('p', { class: 'stage-status' }, 'Model yükleniyor');
  const stage = el('figure', { class: 'stage' }, canvas, status);

  const bd = place.backdrop;
  const page = el('article', { class: `place-view${bd ? ' has-backdrop' : ''}`, id: `page-${place.id}`, 'aria-label': place.name, tabindex: '-1' },
    bd ? el('img', { class: 'backdrop', src: bd.src, alt: '', decoding: 'async', draggable: 'false' }) : null,
    topbar(place.where),
    el('header', { class: 'place-title' }, el('h2', {}, place.name), el('p', {}, place.lede)),
    stage, left, right, nextLinks());

  // keep the model standing on the table painted in the backdrop
  if (bd?.table) {
    page.classList.add('has-table');
    const t = bd.table;
    page.style.setProperty('--tx', `${t.x * 100}%`);
    page.style.setProperty('--ty', `${t.y * 100}%`);
    const fitTable = () => {
      const k = Math.max(innerWidth / bd.width, innerHeight / bd.height);
      const w = t.w * bd.width * k;
      stage.style.setProperty('--tw', `${w.toFixed(1)}px`);
    };
    addEventListener('resize', fitTable);
    fitTable();
  }

  if (place.kilim) {
    const room = el('canvas', { class: 'kilim', 'aria-label': 'Taş zemin üzerinde kilim, sürükleyerek katlanabilir' });
    const btn = (label, id) => el('button', { type: 'button', 'data-k': id }, label);
    const ui = { fold: btn('Katla', 'fold'), move: btn('Taşı', 'move'), reset: btn('Sıfırla', 'reset'), hint: el('p', { class: 'kilim-hint' }) };
    page.classList.add('has-kilim');
    page.prepend(room);
    page.append(el('div', { class: 'kilim-tools' }, el('div', { class: 'kilim-modes' }, ui.fold, ui.move, ui.reset), ui.hint));
    // placeholder card; its target page comes later
    const link = el('a', { class: 'glass right link-card', href: place.kilim.link || '#' },
      el('span', { class: 'card-title' }, place.kilim.linkTitle || 'Devamı'), el('span', { class: 'card-summary' }, place.kilim.linkSummary || 'Yakında eklenecek'),
      el('span', { class: 'card-toggle', 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' }));
    if (!place.kilim.link) {
      link.setAttribute('aria-disabled', 'true');
      link.addEventListener('click', e => e.preventDefault());
    }
    right.append(link);
    stage.hidden = true;
    import('./kilim.js').then(m => m.mountKilim(room, page, place.kilim.base, ui)).catch(console.error);
    return page;
  }

  if (place.pour) {
    const pourCanvas = el('canvas', { class: 'pour', 'aria-hidden': 'true' });
    page.prepend(pourCanvas);
    stage.hidden = true;
    const t = bd.table;
    const anchor = () => {
      const k = Math.max(innerWidth / bd.width, innerHeight / bd.height);
      return { x: innerWidth * t.x, y: innerHeight * t.y, w: t.w * bd.width * k };
    };
    import('./model.js').then(m => m.mountBowl(pourCanvas, place.pour.src, page, anchor)).catch(console.error);
    return page;
  }

  const src = place.model?.src || `assets/models/${place.id}.glb`;
  fetch(src, { method: 'HEAD' }).then(r => {
    if (!r.ok) throw new Error('no model');
    return import('./model.js').then(m => m.mountModel(canvas, src, page, place.model || {}));
  }).then(() => status.remove()).catch(() => {
    // a photo backdrop stands on its own until the model arrives
    if (bd) status.remove();
    else status.textContent = '3B model yakında eklenecek';
    stage.classList.add('empty');
  });
  return page;
}

const pages = {};
const SUBPAGES = [MOTIFS_PAGE].map(p => ({ ...p, ...(({ lon, lat }) => ({ lon, lat }))(PLACES.find(q => q.id === p.parent)) }));
const findPage = id => PLACES.find(p => p.id === id) || SUBPAGES.find(p => p.id === id) || null;
function subTopbar(sub) {
  const parent = PLACES.find(p => p.id === sub.parent);
  const back = el('button', { class: 'back', type: 'button', html: `${BACK_ICON}<span>${parent.name}</span>` });
  back.addEventListener('click', () => { location.hash = `#/${parent.id}`; });
  return el('div', { class: 'topbar' }, back, el('span', { class: 'where' }, sub.name));
}

function pageFor(place) {
  if (!pages[place.id]) {
    pages[place.id] = place.id === 'tarihce' ? buildHistory(place) : place.motifs ? buildMotifs(el, subTopbar) : buildPlace(place);
    document.body.append(pages[place.id]);
  }
  return pages[place.id];
}

// ---------- transitions ----------
// a place that ships as its own self-contained page fills the screen; load it only on first open
function buildEmbed(place) {
  const frame = el('iframe', { class: 'embed', title: place.name, allow: 'fullscreen' });
  const page = el('article', { class: `place-view embed-view embed-${place.id}`, id: `page-${place.id}`, 'aria-label': place.name, tabindex: '-1' }, frame, topbar(''));
  new MutationObserver(() => {
    if (page.classList.contains('open') && !frame.src) frame.src = place.embed;
  }).observe(page, { attributes: true, attributeFilter: ['class'] });
  return page;
}

function showPlace(place) {
  // the history page covers the map; model views sit on the live terrain
  // the history page and pages with their own backdrop hide the map, so stop drawing it
  const covered = place.id === 'tarihce' || !!place.parent || !!place.backdrop || !!place.embed || !!place.kilim;
  map?.pause(covered);
  map?.orbit(!covered && !reduced);
  map?.lowRes(!covered);
}

let busy = Promise.resolve();
function setChrome(visible) {
  for (const c of chrome) c.style.opacity = visible ? '' : '0';
  hotspotLayer.style.pointerEvents = 'none';
  for (const b of hotspotLayer.children) b.tabIndex = visible ? 0 : -1;
}

async function open(place, { instant = false } = {}) {
  const page = pageFor(place);
  setChrome(false);
  if (map && !instant && !reduced) {
    await map.flyTo(place.lon, place.lat, { onCloud: k => (veil.style.opacity = smooth(0.5, 0.97, k)) });
  } else {
    if (map) map.jumpTo(place.lon, place.lat);
    veil.style.transition = 'opacity .5s';
    veil.style.opacity = 1;
    await wait(instant ? 0 : 450);
    veil.style.transition = '';
  }
  page.scrollTop = 0;
  page.classList.add('open');
  showPlace(place);
  await wait(900);
  veil.style.opacity = 0;
  page.focus({ preventScroll: true });
}

async function close(place) {
  const page = pages[place.id];
  veil.style.opacity = 1;
  page.classList.remove('open');
  map?.orbit(false);
  map?.lowRes(false);
  await wait(reduced ? 200 : 700);
  map?.pause(false);
  if (map && !reduced) {
    await map.flyOut(place.lon, place.lat, { duration: 2400, onCloud: k => (veil.style.opacity = 1 - smooth(0, 0.35, k)) });
  } else {
    map?.resetView();
    veil.style.transition = 'opacity .5s';
    veil.style.opacity = 0;
    await wait(500);
    veil.style.transition = '';
  }
  veil.style.opacity = 0;
  setChrome(true);
  hotspotLayer.style.pointerEvents = '';
  hotspotLayer.querySelector(`[data-id="${place.id}"]`)?.focus({ preventScroll: true });
}

async function swap(from, to) {
  veil.style.transition = 'opacity .6s';
  veil.style.opacity = 1;
  await wait(600);
  pages[from.id].classList.remove('open');
  const page = pageFor(to);
  map?.jumpTo(to.lon, to.lat);
  page.scrollTop = 0;
  page.classList.add('open');
  showPlace(to);
  await wait(400);
  veil.style.opacity = 0;
  await wait(600);
  veil.style.transition = '';
  page.focus({ preventScroll: true });
}

function route(first = false) {
  const id = location.hash.replace(/^#\/?/, '');
  const target = findPage(id);
  const prev = findPage(current);
  if (target === prev) return;
  current = target?.id ?? null;
  document.title = target ? `${target.name} - Elazığ` : 'Elazığ - Kuşbakışı';
  busy = busy.then(() => {
    if (target && prev) return swap(prev, target);
    if (target) return open(target, { instant: first });
    if (prev) return close(prev);
  }).catch(console.error);
}

// ---------- hotspots ----------
function buildHotspots() {
  for (const p of PLACES) {
    const b = el('button', { class: `hotspot${p.id === 'tarihce' ? ' center' : ''}`, type: 'button', 'data-id': p.id, 'aria-label': `${p.name}: ${p.lede}` },
      el('span', { class: 'label' }, p.label || p.name), el('span', { class: 'stem' }), el('span', { class: 'pin' }));
    b.addEventListener('click', () => { if (!map?.busy) location.hash = `#/${p.id}`; });
    hotspotLayer.append(b);
  }
}

function placeFlat(meta) {
  // 2D fallback: background-size cover on the satellite image
  const mercY = lat => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
  const imgAR = 5632 / 5120;
  const update = () => {
    const w = innerWidth, h = innerHeight, s = Math.max(w / imgAR, h);
    const iw = s * imgAR, ih = s, ox = (w - iw) / 2, oy = (h - ih) / 2;
    for (const b of hotspotLayer.children) {
      const p = PLACES.find(q => q.id === b.dataset.id);
      const u = (p.lon - meta.west) / (meta.east - meta.west);
      const v = (mercY(meta.north) - mercY(p.lat)) / (mercY(meta.north) - mercY(meta.south));
      b.style.setProperty('--x', `${ox + u * iw}px`);
      b.style.setProperty('--y', `${oy + v * ih}px`);
    }
  };
  addEventListener('resize', update);
  update();
}

// ---------- boot ----------
async function boot() {
  buildHotspots();
  credits = Object.fromEntries((await fetch('assets/photos/credits.json').then(r => r.json()).catch(() => [])).map(c => [c.file, c]));
  const setP = p => loader.style.setProperty('--p', p);
  setP(0.3);

  const canvas = $('.map canvas');
  try {
    if (!canvas.getContext('webgl2')) throw new Error('webgl2');
    const { createMap } = await import('./map.js');
    const lons = PLACES.map(p => p.lon), lats = PLACES.map(p => p.lat);
    const spanKm = Math.max((Math.max(...lons) - Math.min(...lons)) * 87, (Math.max(...lats) - Math.min(...lats)) * 111) * 1.0;
    const focus = { lon: (Math.max(...lons) + Math.min(...lons)) / 2 - 0.03, lat: (Math.max(...lats) + Math.min(...lats)) / 2 + 0.01, spanKm };
    map = await createMap(canvas, { mobile, onProgress: setP, focus });
    let mastBox;
    const measure = () => {
      const mh = $('.masthead').getBoundingClientRect();
      mastBox = { x: mh.left + mh.width / 2, y: mh.bottom + 36, stem: 36, w: mh.width, h: mh.height };
      for (const it of items) it.w = it.h = 0;
    };
    addEventListener('resize', () => measure());
    const items = [...hotspotLayer.children].map(b => ({ b, p: PLACES.find(q => q.id === b.dataset.id), label: $('.label', b) }));
    measure();
    map.onFrame = () => {
      for (const it of items) {
        const pt = map.project(it.p.lon, it.p.lat, 0.15, {});
        Object.assign(it, pt);
        it.w ||= it.label.offsetWidth;
        it.h ||= it.label.offsetHeight;
      }
      // lift labels on longer stems until they do not overlap
      const placed = [mastBox];
      const base = mobile ? 26 : 36;
      for (const it of [...items].sort((a, c) => c.y - a.y)) {
        let stem = base;
        const hit = s => placed.some(q => Math.abs(q.x - it.x) < (q.w + it.w) / 2 + 6 && Math.abs((q.y - q.stem) - (it.y - s)) < (q.h + it.h) / 2 + 4);
        for (let n = 0; n < 6 && hit(stem); n++) stem += it.h + 6;
        it.stem = stem;
        placed.push(it);
        it.b.hidden = !it.visible;
        it.b.style.setProperty('--x', `${it.x.toFixed(1)}px`);
        it.b.style.setProperty('--y', `${it.y.toFixed(1)}px`);
        it.b.style.setProperty('--stem', `${stem}px`);
        const m = it.w / 2 + 10;
        it.b.style.setProperty('--lx', `${(Math.min(innerWidth - m, Math.max(m, it.x)) - it.x).toFixed(1)}px`);
      }
    };
  } catch (e) {
    console.warn('3B harita açılamadı, düz görünüm kullanılıyor: ' + e);
    $('.map').classList.add('flat');
    placeFlat(await fetch('assets/terrain/meta.json').then(r => r.json()));
  }
  setP(1);
  await wait(250);
  loader.classList.add('done');
  addEventListener('hashchange', () => route());
  route(true);
}

$('.credit-link').addEventListener('click', () => $('dialog.credits').showModal());
$('dialog.credits button').addEventListener('click', () => $('dialog.credits').close());

const wait = ms => new Promise(r => setTimeout(r, ms));
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

boot();
