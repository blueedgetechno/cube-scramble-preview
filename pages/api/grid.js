import { SIZES, THEMES, GAP, parseGrid } from '../../lib/grid';

export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD, OPTIONS');
    return res.status(405).json({ error: 'Use GET with grid query parameters.' });
  }

  const configuration = parseGrid(req.query);
  if (configuration.error) {
    return res.status(400).json({ error: configuration.error });
  }
  const { size, rows, columns, state, theme } = configuration;
  const count = rows * columns;

  const cellSize = SIZES[size];
  const width = columns * cellSize + (columns - 1) * GAP;
  const height = rows * cellSize + (rows - 1) * GAP;
  const cells = Array.from({ length: count }, (_, index) => {
    const x = (index % columns) * (cellSize + GAP);
    const y = Math.floor(index / columns) * (cellSize + GAP);
    const color = THEMES[theme].fills[index < state.length ? Number(state[index]) : 0];
    return `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="${color}"/>`;
  }).join('');

  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.status(200).send(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Color grid">${cells}</svg>`
  );
}
