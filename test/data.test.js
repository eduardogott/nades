const test = require('node:test');
const assert = require('node:assert/strict');
const { MAPS, TY, L, EX } = require('../public/data.js');

// Same rule app.js uses to turn a lineup title into its id. Saved screenshots
// are keyed by these ids, so renaming a lineup orphans its screenshots.
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const siteKeys = MAPS.flatMap(m => m.sites.map(([s]) => `${m.id}-${s}`));

test('every map site has lineups and at least one execute', () => {
  for (const k of siteKeys) {
    assert.ok(L[k]?.length, `no lineups for ${k}`);
    assert.ok(EX[k]?.length, `no executes for ${k}`);
  }
});

test('no lineups or executes for a site that is not on a map', () => {
  for (const k of [...Object.keys(L), ...Object.keys(EX)]) assert.ok(siteKeys.includes(k), `unknown site ${k}`);
});

test('lineups are complete and have unique ids within their site', () => {
  for (const [k, rows] of Object.entries(L)) {
    const ids = new Set();
    for (const row of rows) {
      const [t, side, title, from, stand, aim, thr] = row;
      assert.ok(TY[t], `${k}: bad grenade type ${t}`);
      assert.ok(['T', 'CT'].includes(side), `${k}: bad side ${side}`);
      for (const [name, v] of Object.entries({ title, from, stand, aim, throw: thr })) {
        assert.ok(typeof v === 'string' && v.trim(), `${k} "${title}": empty ${name}`);
      }
      const id = slug(title);
      assert.ok(!ids.has(id), `${k}: duplicate lineup id ${id}`);
      ids.add(id);
    }
  }
});

test('every execute step points at a lineup of the same site', () => {
  for (const [k, list] of Object.entries(EX)) {
    const ids = new Set(L[k].map(r => slug(r[2])));
    const exIds = new Set();
    for (const [id, title, sum, team, steps] of list) {
      assert.match(id, /^[a-z0-9-]+$/, `${k}: execute id ${id} must be URL-safe`);
      assert.ok(!exIds.has(id), `${k}: duplicate execute id ${id}`);
      exIds.add(id);
      assert.ok(title && sum && team, `${k} ${id}: missing title, summary or team text`);
      assert.ok(steps.length >= 2, `${k} ${id}: a one-man execute needs at least two grenades`);
      for (const s of steps) assert.ok(ids.has(s.split('|')[0]), `${k} ${id}: unknown lineup ${s}`);
    }
  }
});
