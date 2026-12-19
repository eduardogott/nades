const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const pub = path.join(__dirname, '..', 'public');
const read = f => fs.readFileSync(path.join(pub, f), 'utf8');

test('every local file index.html links to exists', () => {
  const html = read('index.html');
  const refs = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m => m[1]);
  assert.ok(refs.length >= 4);
  for (const ref of refs) assert.ok(fs.existsSync(path.join(pub, ref)), `missing ${ref}`);
});

test('every font file in fonts.css exists', () => {
  const css = read('fonts/fonts.css');
  const files = [...css.matchAll(/url\(\.\/([^)]+)\)/g)].map(m => m[1]);
  assert.ok(files.length > 0);
  for (const f of files) assert.ok(fs.existsSync(path.join(pub, 'fonts', f)), `missing font ${f}`);
});

test('no inline scripts, handlers or styles (blocked by the CSP in _headers)', () => {
  const html = read('index.html');
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/);
  assert.doesNotMatch(html, /<style/);
  for (const f of ['index.html', 'app.js']) {
    const src = read(f);
    assert.doesNotMatch(src, /\son[a-z]+="/, `inline handler in ${f}`);
    assert.doesNotMatch(src, /\sstyle="/, `inline style attribute in ${f}`);
  }
});

test('no resources from other hosts', () => {
  for (const f of ['index.html', 'style.css', 'app.js']) {
    assert.doesNotMatch(read(f), /(?:src|href)="https?:|url\(["']?https?:|@import/, `external resource in ${f}`);
  }
});

test('the app scripts parse', () => {
  for (const f of ['data.js', 'app.js']) assert.doesNotThrow(() => new Function(read(f)), `syntax error in ${f}`);
});
