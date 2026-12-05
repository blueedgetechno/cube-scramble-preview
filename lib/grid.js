export const SIZES = { sm: 16, md: 20, lg: 24 };
export const COLORS = [
  { name: 'gray', fill: '#d1d5db' },
  { name: 'green', fill: '#22c55e' },
  { name: 'red', fill: '#ef4444' },
];
export const THEMES = {
  0: { background: '#ffffff', foreground: '#111827', fills: COLORS.map((color) => color.fill) },
  1: { background: '#191919', foreground: '#f3f4f6', fills: ['#434343', COLORS[1].fill, COLORS[2].fill] },
};
export const GAP = 1;

export function parseGrid(query) {
  const size = query.size === undefined ? 'md' : query.size;
  const r = query.r === undefined ? '10' : query.r;
  const c = query.c === undefined ? '10' : query.c;
  const theme = query.th === undefined ? '1' : query.th;
  if (theme !== '0' && theme !== '1') {
    return { error: 'Use th=0 for light or th=1 for dark.' };
  }
  const validDimension = (value) =>
    typeof value === 'string' && /^(?:[1-9]\d?|100)$/.test(value);

  if (typeof size !== 'string' || !Object.hasOwn(SIZES, size) ||
      !validDimension(r) || !validDimension(c)) {
    return { error: 'Use size=sm, md or lg, and r and c as integers from 1 to 100.' };
  }

  const rows = Number(r);
  const columns = Number(c);
  const count = rows * columns;
  const state = query.s === undefined ? '' : query.s;
  if (typeof state !== 'string' || !/^[012]*$/.test(state) || state.length > count) {
    return { error: `s must contain only 0, 1 and 2, with at most ${count} digits.` };
  }

  return { size, rows, columns, state, theme };
}
