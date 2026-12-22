// Plays the scenes, draws the blueprints and keeps the review list. The words and the places are in scenes.mjs.
import { SCENES, BLUEPRINTS, QUESTIONS, CONTROLS, STRIDE } from './scenes.mjs';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const still = matchMedia('(prefers-reduced-motion: reduce)');
const byId = (sheet, id) => sheet.nodes.find((n) => n.id === id);
const H = 58, WIDE = 960, HIGH = 440;
const ICONS = {
  attacker: '<path d="M12 3a7.500 7.500 0 0 1 7.500 7.500c0 2.600-1.200 4.400-3 5.600V19a1.500 1.500 0 0 1-1.500 1.500H9A1.500 1.500 0 0 1 7.500 19v-2.900c-1.800-1.200-3-3-3-5.600A7.500 7.500 0 0 1 12 3zM9 11h.01M15 11h.01M10.500 20.500v-2.500M13.500 20.500v-2.500"/>',
  server: '<rect x="3.500" y="4" width="17" height="6.500" rx="1.500"/><rect x="3.500" y="13.500" width="17" height="6.500" rx="1.500"/><path d="M7 7.250h.01M7 16.750h.01M11 7.250h6M11 16.750h6"/>',
  data: '<ellipse cx="12" cy="5.800" rx="7.500" ry="2.800"/><path d="M4.500 5.800v12.400C4.500 19.700 7.900 21 12 21s7.500-1.300 7.500-2.800V5.800M4.500 12c0 1.500 3.400 2.800 7.500 2.800s7.500-1.300 7.500-2.800"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.5-4.300 3.200-6.500 7.500-6.500s7 2.200 7.500 6.500"/>',
  shield: '<path d="M12 3l7.500 2.800v5.400c0 4.600-3.100 8-7.500 9.800-4.400-1.800-7.500-5.200-7.500-9.800V5.800zM8.800 12l2.300 2.300 4.100-4.600"/>',
  key: '<circle cx="8" cy="15.700" r="4.200"/><path d="M11 12.700L19.700 4M16.200 7.500l2.800 2.800M13.300 10.400l1.900 1.900"/>',
  globe: '<circle cx="12" cy="12" r="8.800"/><path d="M3.200 12h17.600M12 3.200c2.600 2.600 3.800 5.500 3.800 8.800s-1.200 6.200-3.800 8.800c-2.600-2.600-3.800-5.500-3.800-8.800s1.200-6.200 3.800-8.800z"/>',
  net: '<circle cx="12" cy="5" r="2.300"/><circle cx="5" cy="19" r="2.300"/><circle cx="19" cy="19" r="2.300"/><path d="M12 7.300V12M12 12l-5.500 5.200M12 12l5.500 5.200"/>',
  eye: '<path d="M2.500 12S6 5.800 12 5.800 21.500 12 21.500 12 18 18.200 12 18.200 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
  code: '<path d="M8.500 7L3.500 12l5 5M15.500 7l5 5-5 5M13.500 4.500l-3 15"/>',
};

/* ---------- drawing ---------- */
const pen = document.createElement('canvas').getContext('2d');
const wide = (text, font) => { pen.font = font + ' Alexandria, system-ui, sans-serif'; return pen.measureText(text).width; };
const words = (state) => (state || '').slice(5);
// a node is as wide as the longest thing it will ever say, so it never changes size
const width = (n) => Math.max(116, Math.ceil(Math.max(wide(n.label, '600 14px'), ...(n.says || [n.note]).map((t) => wide(t || '', '400 12.5px')))) + 60);

function node(n, state) {
  const w = width(n), x = n.x - w / 2, y = n.y - H / 2, second = n.note || words(state);
  return `<g class="node ${(state || '').slice(0, 4)}" data-id="${n.id}"><rect x="${x}" y="${y}" width="${w}" height="${H}" rx="6"/><g class="icon" transform="translate(${x + 13} ${n.y - 12})">${ICONS[n.icon]}</g>` +
    `<text x="${x + 47}" y="${n.y + (second ? -3 : 5)}">${esc(n.label)}</text>${second ? `<text class="${n.note ? 'note' : 'word'}" x="${x + 47}" y="${n.y + 16}">${esc(second)}</text>` : ''}</g>`;
}
const zones = (list = []) => list.map((z) => `<g class="zone"><rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="6"/><text x="${z.x + 14}" y="${z.y + 24}">${esc(z.label)}</text></g>`).join('');
const heads = (prefix, kinds) => `<defs>${kinds.map((k) => `<marker id="${prefix}-${k}" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="12" refX="11" refY="6" orient="auto"><path class="tip k-${k}" d="M0 0L13 6L0 12Z"/></marker>`).join('')}</defs>`;
// where the line from one node towards a point leaves its box
function rim(n, px, py, gap = 5) {
  const dx = px - n.x, dy = py - n.y, k = Math.min(dx ? (width(n) / 2 + gap) / Math.abs(dx) : 9, dy ? (H / 2 + gap) / Math.abs(dy) : 9);
  return [n.x + dx * k, n.y + dy * k];
}
function line(a, b, via, shift = 0) {
  if (via) return `M${rim(a, ...via)}Q${via} ${rim(b, ...via)}`;
  const l = Math.hypot(b.x - a.x, b.y - a.y), nx = -(b.y - a.y) / l * shift, ny = (b.x - a.x) / l * shift, p = rim(a, b.x, b.y), q = rim(b, a.x, a.y);
  return `M${p[0] + nx} ${p[1] + ny}L${q[0] + nx} ${q[1] + ny}`;
}
function measure(d) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); return p; }

/* ---------- the player ---------- */
const svg = $('scene'), stage = $('stage'), TRAVEL = 1300;
let scene, at = 0, playing = !still.matches, moving = playing, clock = 0, last = 0, rest = 0, trip = null;
const path = (t) => line(byId(scene, t.from), byId(scene, t.to), t.via);
const pair = (t) => [t.from, t.to].sort() + '' + (t.via || '');

function stateAfter(count) {
  const st = Object.fromEntries(scene.nodes.filter((n) => n.state).map((n) => [n.id, n.state]));
  scene.steps.slice(0, count).forEach((s) => Object.assign(st, s.state));
  return st;
}
const trail = (t, id = '') => `<path class="trail k-${t.kind}" ${id} d="${path(t)}" pathLength="1" ${t.stop ? `stroke-dasharray="${t.stop} 2"` : `marker-end="url(#tip-${t.kind})"`}/>`;
// the mark across a line where a request was refused
function barrier(t) {
  const p = measure(path(t)), l = p.getTotalLength(), a = p.getPointAtLength(l * t.stop), b = p.getPointAtLength(l * t.stop + 1), ux = b.x - a.x, uy = b.y - a.y, x = a.x + ux * 14, y = a.y + uy * 14;
  return `<path class="barrier" d="M${x + uy * 19} ${y - ux * 19}L${x - uy * 19} ${y + ux * 19}"/>`;
}
// everything that has happened before step i, then the step itself, ready to run or finished
function paint(i, done) {
  const s = scene.steps[i], before = scene.steps.slice(0, i), st = stateAfter(done ? i + 1 : i), latest = {};
  before.forEach((t) => { if (t.to) latest[pair(t)] = t; });
  if (s.to) delete latest[pair(s)];
  svg.innerHTML = heads('tip', ['request', 'data', 'control', 'threat']) + zones(scene.zones) +
    scene.links.map(([a, b]) => `<path class="link" d="${line(byId(scene, a), byId(scene, b))}"/>`).join('') +
    Object.values(latest).map((t) => trail(t) + (t.stop ? barrier(t) : '')).join('') + (s.to ? trail(s, 'id="now"') : '') + (done && s.stop ? barrier(s) : '') +
    scene.nodes.map((n) => node(n, st[n.id])).join('') + '<g class="token"></g>';
  trip = null;
  if (s.to) { const p = svg.querySelector('#now'), l = p.getTotalLength(); trip = { p, l, end: s.stop || 1, seat: null }; } else svg.querySelector(`[data-id="${s.from}"]`).classList.add('busy', 'k-' + s.kind);
  move(done ? 1 : 0);
}
// The tag stands beside its line, at the first place where it covers nothing.
function seat(s, w) {
  const mine = s.to ? pair(s) : '', from = byId(scene, s.from);
  const solid = scene.nodes.map((n) => [n.x - width(n) / 2 - 6, n.y - H / 2 - 6, n.x + width(n) / 2 + 6, n.y + H / 2 + 6]);
  const frames = (scene.zones || []).flatMap((z) => [[z.x, z.y, z.x, z.y + z.h], [z.x + z.w, z.y, z.x + z.w, z.y + z.h], [z.x, z.y, z.x + z.w, z.y], [z.x, z.y + z.h, z.x + z.w, z.y + z.h], [z.x + 8, z.y + 8, z.x + 20 + wide(z.label, '400 13px'), z.y + 32]]);
  const lines = scene.links.map(([a, b]) => ({ from: a, to: b })).concat(scene.steps.slice(0, at)).filter((t) => t.to && pair(t) !== mine).flatMap((t) => {
    const p = measure(path(t)), l = p.getTotalLength();
    return Array.from({ length: 41 }, (_, i) => { const q = p.getPointAtLength(l * i / 40); return [q.x - 3, q.y - 3, q.x + 3, q.y + 3]; });
  });
  const free = (x, y, walls) => x - w / 2 > 4 && x + w / 2 < WIDE - 4 && y > 17 && y < HIGH - 17 && !walls.some(([a, b, c, d]) => x + w / 2 > a && x - w / 2 < c && y + 13 > b && y - 13 < d);
  if (!trip) return [from.x, from.y + (free(from.x, from.y - H / 2 - 22, lines) ? -1 : 1) * (H / 2 + 22)];
  for (const walls of [[...solid, ...lines, ...frames], [...solid, ...lines], solid]) for (const f of [.5, .42, .58, .34, .66, .26, .74, .18]) {
    const p = trip.p.getPointAtLength(trip.l * trip.end * f), q = trip.p.getPointAtLength(trip.l * trip.end * f + 1), ux = q.x - p.x, uy = q.y - p.y;
    for (const side of ux >= 0 ? [1, -1] : [-1, 1]) {
      const nx = uy * side, ny = -ux * side, gap = Math.abs(nx) * w / 2 + Math.abs(ny) * 13 + 13, x = p.x + nx * gap, y = p.y + ny * gap;
      if (free(x, y, walls)) return [x, y];
    }
  }
  const to = byId(scene, s.to);
  return [(from.x + to.x) / 2, Math.min(from.y, to.y) - H / 2 - 22];
}
function move(f) {
  const s = scene.steps[at], tag = f >= 1 && s.stop ? 'Stopped' : s.tag, w = wide(tag, '600 13px') + 20, e = f * f * (3 - 2 * f), g = svg.querySelector('.token');
  if (!trip || !trip.seat || trip.tag !== tag) { const place = seat(s, w); if (trip) Object.assign(trip, { seat: place, tag }); g.dataset.x = place[0]; g.dataset.y = place[1]; }
  const x = +g.dataset.x, y = +g.dataset.y; let dot = null;
  if (trip) {
    dot = trip.p.getPointAtLength(trip.l * trip.end * e);
    trip.p.setAttribute('stroke-dasharray', `${Math.max(.001, trip.end * e)} 2`); trip.p.style.markerEnd = f >= 1 ? '' : 'none';
  }
  g.setAttribute('class', 'token k-' + s.kind);
  g.innerHTML = (dot && f < 1 ? `<circle cx="${dot.x}" cy="${dot.y}" r="9"/>` : '') + `<rect x="${x - w / 2}" y="${y - 13}" width="${w}" height="26" rx="5"/><text x="${x - w / 2 + 10}" y="${y + 5}">${esc(tag)}</text>`;
  if (stage.scrollWidth > stage.clientWidth + 2) stage.scrollLeft = (dot ? (dot.x + x) / 2 : x) * stage.scrollWidth / WIDE - stage.clientWidth / 2;
}
function settle() { const s = scene.steps[at]; clock = Math.max(clock, TRAVEL); if (s.state || s.stop) paint(at, true); else move(1); label(); }
function label() {
  const end = at === scene.steps.length - 1 && clock >= TRAVEL;
  $('play').textContent = playing ? 'Pause' : end ? 'Replay' : 'Play';
  $('step-text').setAttribute('aria-live', playing ? 'off' : 'polite');
}
function go(i, how = {}) {
  const s = scene.steps[i]; at = i; clock = 0; last = 0; rest = 1300 + s.text.length * 34;
  if ('play' in how) playing = how.play;
  moving = !how.jump && !still.matches;
  $('step-text').textContent = s.text; $('count').textContent = `Step ${i + 1} of ${scene.steps.length}`;
  $('back').disabled = i === 0; $('next').disabled = i === scene.steps.length - 1;
  paint(i, false); if (!moving) settle(); label();
}
function tick(t) {
  requestAnimationFrame(tick);
  const box = svg.getBoundingClientRect(), busy = playing || (moving && clock < TRAVEL);
  if (!busy || document.querySelector('dialog[open]') || box.bottom < 0 || box.top > innerHeight) { last = 0; return; }
  if (!last) { last = t; return; }
  const before = clock; clock += Math.min(64, t - last); last = t;
  if (before < TRAVEL) { if (clock < TRAVEL) move(clock / TRAVEL); else settle(); } else if (clock > TRAVEL + rest) { if (at < scene.steps.length - 1) go(at + 1); else { playing = false; label(); } }
}
function open(id, play) {
  scene = SCENES.find((s) => s.id === id);
  scene.nodes.forEach((n) => { n.says = [n.state, ...scene.steps.map((s) => s.state && s.state[n.id])].map(words); });
  document.querySelectorAll('#scene-list button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
  const list = $('scene-list'), b = list.querySelector('[aria-pressed=true]');
  if (list.scrollWidth > list.clientWidth) list.scrollLeft = b.offsetLeft - list.offsetLeft - 16;
  $('scene-name').textContent = scene.name; $('scene-why').textContent = scene.why;
  $('scene-points').innerHTML = scene.points.map(([h, p]) => `<div><dt>${esc(h)}</dt><dd>${esc(p)}</dd></div>`).join('');
  svg.setAttribute('aria-label', scene.name + '. ' + scene.steps.map((s) => s.text).join(' '));
  go(0, { play });
}
$('scene-list').innerHTML = SCENES.map((s) => `<button type="button" data-id="${s.id}">${esc(s.name)}<small>${esc(s.topic)}</small></button>`).join('');
$('scene-list').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { open(b.dataset.id, !still.matches); history.replaceState(null, '', '#' + b.dataset.id); } });
$('play').onclick = () => {
  if (playing) { playing = moving = false; label(); return; }
  if (clock < TRAVEL) { playing = moving = true; label(); } else go(at < scene.steps.length - 1 ? at + 1 : 0, { play: true });
};
$('back').onclick = () => go(at - 1, { play: false, jump: true });
$('next').onclick = () => go(at + 1, { play: false });

/* ---------- the blueprints ---------- */
function plan(id) {
  const b = BLUEPRINTS.find((x) => x.id === id), both = new Set(b.links.map((l) => l[0] + '>' + l[1]));
  document.querySelectorAll('#plan-list button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.id === id)));
  $('plan-text').textContent = b.text; $('plan').setAttribute('aria-label', b.name + '. ' + b.text);
  $('plan').innerHTML = heads('p', ['line', 'control', 'threat']) + zones(b.zones) +
    b.links.map(([f, t, k = 'line', via]) => `<path class="wire k-${k}" d="${line(byId(b, f), byId(b, t), via, both.has(t + '>' + f) ? 8 : 0)}" marker-end="url(#p-${k})"/>`).join('') + b.nodes.map((n) => node(n)).join('');
}
$('plan-list').innerHTML = BLUEPRINTS.map((b) => `<button type="button" data-id="${b.id}">${esc(b.name)}</button>`).join('');
$('plan-list').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) plan(b.dataset.id); });
$('flow').onclick = () => { const on = $('plan').classList.toggle('flowing'); $('flow').textContent = on ? 'Stop the flow' : 'Show the flow'; };

/* ---------- the review ---------- */
$('questions').innerHTML = QUESTIONS.map(([t, q, a]) => `<tr><th scope="row">${esc(t)}</th><td>${esc(q)}</td><td>${esc(a)}</td></tr>`).join('');
$('claims').innerHTML = CONTROLS.map((c) => `<details><summary><b>${esc(c.name)}</b><span>${esc(c.claim)}</span></summary><dl><div><dt>A pattern that holds</dt><dd>${esc(c.pattern)}</dd></div><div><dt>Evidence to ask for</dt><dd><ul>${c.evidence.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></dd></div><div><dt>How it usually fails</dt><dd>${esc(c.failure)}</dd></div></dl></details>`).join('');
$('checks').innerHTML = STRIDE.map(([t, q, a]) => `<label><input type="checkbox"><b>${esc(t)}</b><span>${esc(q)}<small>${esc(a)}</small></span></label>`).join('');
const boxes = [...$('checks').querySelectorAll('input')];
const tally = () => { const n = boxes.filter((b) => b.checked).length; $('tally').textContent = `${n} of ${boxes.length} ${n === 1 ? 'has' : 'have'} an owner and evidence`; };
$('checks').addEventListener('change', tally);
$('reset').onclick = () => { boxes.forEach((b) => { b.checked = false; }); tally(); };

/* ---------- where to begin ---------- */
// addresses people may have kept: a subject opens its first scene, and the parts that moved lead to their new place
const MOVED = { apps: 'applications', endpoints: 'notes', telemetry: 'notes', resilience: 'notes', grc: 'notes', workbench: 'review' };
function wanted() {
  const h = MOVED[location.hash.slice(1)] || location.hash.slice(1), s = SCENES.find((x) => x.id === h) || SCENES.find((x) => x.topic.toLowerCase().replace(' ', '-') === h);
  if (!s && location.hash.slice(1) in MOVED) $(h).scrollIntoView();
  return s;
}
tally(); plan(BLUEPRINTS[0].id); open((wanted() || SCENES[0]).id, playing);
addEventListener('hashchange', () => { const s = wanted(); if (s) { open(s.id, !still.matches); $('player').scrollIntoView({ block: 'center' }); } });
if (document.fonts) document.fonts.ready.then(() => { paint(at, clock >= TRAVEL); plan(document.querySelector('#plan-list [aria-pressed=true]').dataset.id); });
requestAnimationFrame(tick);
