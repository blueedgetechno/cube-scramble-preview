const { test } = require('node:test');
const assert = require('node:assert/strict');

const baseURL = process.env.TEST_BASE_URL || 'http://localhost:3000';

test('grid defaults to 10 rows, 10 columns and 20px cells without headings', async () => {
  const response = await fetch(`${baseURL}/grid`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /data-rows="10" data-columns="10"/);
  assert.match(html, /grid-template-columns:repeat\(10, 20px\)/);
  assert.equal((html.match(/<button /g) || []).length, 100);
  assert.match(html, /width:20px;height:20px/);
  assert.doesNotMatch(html, /<h[1-6]\b|<title>/);
});

test('grid honors custom dimensions and each cell size', async () => {
  for (const [size, pixels] of [['sm', 16], ['md', 20], ['lg', 24]]) {
    const response = await fetch(`${baseURL}/grid?size=${size}&r=2&c=3`);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /data-rows="2" data-columns="3"/);
    assert.equal((html.match(/<button /g) || []).length, 6);
    assert.ok(html.includes(`grid-template-columns:repeat(3, ${pixels}px)`));
    assert.ok(html.includes(`width:${pixels}px;height:${pixels}px`));
  }
  const response = await fetch(`${baseURL}/grid?r=100&c=1`);
  assert.equal(response.status, 200);
  assert.equal(((await response.text()).match(/<button /g) || []).length, 100);
});

test('grid rejects invalid, oversized and duplicate parameters explicitly', async () => {
  for (const query of [
    'r=0', 'r=-1', 'r=1.5', 'r=101', 'c=101', 'c=abc',
    'size=xl', 'size=', 'r=2&r=3', 'size=sm&size=lg',
    's=3', 's=01a', 's=0&s=1', 'r=1&c=1&s=01', 'th=2', 'th=', 'th=0&th=1',
  ]) {
    const response = await fetch(`${baseURL}/grid?${query}`);
    assert.equal(response.status, 400, query);
    assert.match(await response.text(), /role="alert"/);
  }
});

test('page defaults to dark and supports light backgrounds and cell palettes', async () => {
  for (const [query, background, colors] of [
    ['', '#191919', ['#434343', '#22c55e', '#ef4444']],
    ['&th=1', '#191919', ['#434343', '#22c55e', '#ef4444']],
    ['&th=0', '#ffffff', ['#d1d5db', '#22c55e', '#ef4444']],
  ]) {
    const response = await fetch(`${baseURL}/grid?r=1&c=3&s=012${query}`);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes(`background:${background}`));
    assert.deepEqual([...html.matchAll(/<button[^>]*style="[^"]*background:(#[a-f0-9]+)/g)].map((match) => match[1]), colors);
  }
});

test('interactive grid renders URL state row-by-row and pads missing cells gray', async () => {
  const response = await fetch(`${baseURL}/grid?r=2&c=3&s=01212`);
  assert.equal(response.status, 200);
  const html = await response.text();
  const labels = [...html.matchAll(/aria-label="Row (\d+), column (\d+): (gray|green|red)"/g)];
  assert.deepEqual(labels.map((match) => match.slice(1)), [
    ['1', '1', 'gray'], ['1', '2', 'green'], ['1', '3', 'red'],
    ['2', '1', 'green'], ['2', '2', 'red'], ['2', '3', 'gray'],
  ]);
});
