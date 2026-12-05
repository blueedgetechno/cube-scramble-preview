const { test } = require('node:test');
const assert = require('node:assert/strict');

const baseURL = process.env.TEST_BASE_URL || 'http://localhost:3000';

test('SVG grid defaults to an exact-size transparent gray 10 by 10 grid', async () => {
  const response = await fetch(`${baseURL}/api/grid`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^image\/svg\+xml/);
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
  const svg = await response.text();
  assert.match(svg, /width="209" height="209" viewBox="0 0 209 209"/);
  assert.equal((svg.match(/<rect /g) || []).length, 100);
  assert.equal((svg.match(/fill="#434343"/g) || []).length, 100);
  assert.doesNotMatch(svg, /background|\br[xy]=|<script|<title/);
});

test('SVG state is row-major, gray-padded and matches cell sizes with 1px gaps', async () => {
  for (const [size, pixels] of [['sm', 16], ['md', 20], ['lg', 24]]) {
    const response = await fetch(`${baseURL}/api/grid?size=${size}&r=2&c=3&s=01212&th=0`);
    assert.equal(response.status, 200);
    const svg = await response.text();
    assert.ok(svg.includes(`width="${pixels * 3 + 2}" height="${pixels * 2 + 1}"`));
    const cells = [...svg.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" fill="([^"]+)"\/>/g)];
    assert.deepEqual(cells.map((cell) => cell[5]), [
      '#d1d5db', '#22c55e', '#ef4444', '#22c55e', '#ef4444', '#d1d5db',
    ]);
    assert.deepEqual(cells.map((cell) => [+cell[1], +cell[2]]), [
      [0, 0], [pixels + 1, 0], [(pixels + 1) * 2, 0],
      [0, pixels + 1], [pixels + 1, pixels + 1], [(pixels + 1) * 2, pixels + 1],
    ]);
    assert.ok(cells.every((cell) => +cell[3] === pixels && +cell[4] === pixels));
  }
});

test('SVG grid rejects malformed state and grid parameters with CORS errors', async () => {
  for (const query of ['s=3', 's=01a', 's=0&s=1', 'r=1&c=1&s=01', 'r=101', 'c=0', 'size=xl', 'th=2', 'th=', 'th=0&th=1']) {
    const response = await fetch(`${baseURL}/api/grid?${query}`);
    assert.equal(response.status, 400, query);
    assert.ok((await response.json()).error);
    assert.equal(response.headers.get('access-control-allow-origin'), '*');
  }
});

test('SVG theme changes the palette without changing state, dimensions or transparency', async () => {
  for (const [theme, expected] of [
    ['0', ['#d1d5db', '#22c55e', '#ef4444']],
    ['1', ['#434343', '#22c55e', '#ef4444']],
  ]) {
    const svg = await (await fetch(`${baseURL}/api/grid?r=1&c=3&s=012&th=${theme}`)).text();
    assert.deepEqual([...svg.matchAll(/fill="([^"]+)"/g)].map((match) => match[1]), expected);
    assert.match(svg, /width="62" height="20"/);
    assert.equal((svg.match(/<rect /g) || []).length, 3);
  }
});

test('SVG grid supports HEAD and preflight and rejects POST', async () => {
  const head = await fetch(`${baseURL}/api/grid?s=012`, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.match(head.headers.get('content-type'), /^image\/svg\+xml/);
  assert.equal(await head.text(), '');
  const options = await fetch(`${baseURL}/api/grid`, { method: 'OPTIONS' });
  assert.equal(options.status, 204);
  assert.equal(options.headers.get('access-control-allow-methods'), 'GET, HEAD, OPTIONS');
  assert.equal(await options.text(), '');
  const post = await fetch(`${baseURL}/api/grid`, { method: 'POST' });
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('allow'), 'GET, HEAD, OPTIONS');
});
