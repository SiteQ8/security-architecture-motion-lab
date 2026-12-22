// node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SCENES, BLUEPRINTS, QUESTIONS, CONTROLS, STRIDE } from '../lab/scenes.mjs';

const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const player = readFileSync(new URL('../lab/lab.mjs', import.meta.url), 'utf8');
const sheets = [...SCENES, ...BLUEPRINTS];

test('names are used once', () => {
  assert.equal(new Set(sheets.map((s) => s.id)).size, sheets.length);
  for (const s of sheets) assert.equal(new Set(s.nodes.map((n) => n.id)).size, s.nodes.length, s.id);
});

test('every line and every step joins nodes of its own sheet', () => {
  for (const s of sheets) {
    const ids = new Set(s.nodes.map((n) => n.id));
    for (const [a, b] of s.links) assert.ok(ids.has(a) && ids.has(b), `${s.id}: ${a} to ${b}`);
    for (const t of s.steps || []) {
      assert.ok(ids.has(t.from) && (!t.to || ids.has(t.to)), `${s.id}: ${t.text}`);
      for (const id of Object.keys(t.state || {})) assert.ok(ids.has(id), `${s.id}: ${id}`);
    }
  }
});

test('nodes and zones stay on the sheet', () => {
  for (const s of sheets) {
    for (const n of s.nodes) assert.ok(n.x >= 70 && n.x <= 890 && n.y >= 35 && n.y <= 405, `${s.id}: ${n.id}`);
    for (const z of s.zones || []) assert.ok(z.x >= 0 && z.y >= 0 && z.x + z.w <= 960 && z.y + z.h <= 440, `${s.id}: ${z.label}`);
  }
});

test('each step has a kind, a tag and a sentence, and each state has its words', () => {
  for (const s of SCENES) for (const t of s.steps) {
    assert.ok(['request', 'data', 'control', 'threat'].includes(t.kind), `${s.id}: ${t.kind}`);
    assert.ok(t.tag && t.text.endsWith('.'), `${s.id}: ${t.text}`);
    if (t.stop) assert.ok(t.to && t.stop > 0 && t.stop < 1, s.id);
    for (const v of Object.values(t.state || {})) assert.match(v, /^(lost|safe) \S/, s.id);
  }
});

test('every icon is drawn', () => {
  for (const s of sheets) for (const n of s.nodes) assert.ok(player.includes(`  ${n.icon}: '<`), `${s.id}: ${n.icon}`);
});

test('the numbers in the headings are the numbers on the page', () => {
  const word = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  const terms = page.split('id="glossary"')[1].match(/<dt>/g).length;
  for (const [n, rest] of [[SCENES.length, ' short scenes'], [BLUEPRINTS.length, ' blueprints'], [QUESTIONS.length, ' questions to open with'], [CONTROLS.length, ' claims'], [STRIDE.length, ' questions before you sign'], [terms, ' terms']]) assert.ok(page.includes(word[n] + rest), n + rest);
});
