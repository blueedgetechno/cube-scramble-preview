import { useState } from 'react';
import { SIZES, COLORS, THEMES, GAP, parseGrid } from '../lib/grid';

export function getServerSideProps({ query, res }) {
  const props = parseGrid(query);
  if (props.error) {
    res.statusCode = 400;
  }
  return { props };
}

function Grid({ size, rows, columns, state, theme }) {
  const count = rows * columns;
  const [cells, setCells] = useState(() => Array.from(
    { length: count }, (_, index) => index < state.length ? Number(state[index]) : 0
  ));
  const [warning, setWarning] = useState('');

  function toggle(index) {
    const next = cells.slice();
    next[index] = (next[index] + 1) % COLORS.length;
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('s', next.join(''));
      window.history.replaceState(window.history.state, '', url);
      setCells(next);
      setWarning('');
    } catch (error) {
      console.error('Unable to update grid URL:', error);
      setWarning('The grid URL could not be updated. The cell was not changed.');
    }
  }

  return (
    <>
      <div
        className="grid"
        aria-label="Color grid"
        data-rows={rows}
        data-columns={columns}
        style={{ gridTemplateColumns: `repeat(${columns}, ${SIZES[size]}px)`, gap: GAP }}
      >
        {cells.map((color, index) => (
          <button
            key={index}
            type="button"
            className={`cell ${COLORS[color].name}`}
            style={{ width: SIZES[size], height: SIZES[size], background: THEMES[theme].fills[color] }}
            aria-label={`Row ${Math.floor(index / columns) + 1}, column ${index % columns + 1}: ${COLORS[color].name}`}
            onClick={() => toggle(index)}
          />
        ))}
      </div>
      {warning && <p role="status">{warning}</p>}
      <style jsx>{`
        .grid { display: grid; width: max-content; }
        .cell { padding: 0; border: 0; border-radius: 0; cursor: pointer; }
        .cell:focus-visible { outline: 2px solid ${THEMES[theme].foreground}; outline-offset: -2px; }
      `}</style>
    </>
  );
}

export default function GridPage({ error, ...configuration }) {
  const theme = THEMES[configuration.theme || '1'];
  return (
    <>
      {error
        ? <p role="alert">{error}</p>
        : <Grid key={`${configuration.rows}:${configuration.columns}:${configuration.state}`} {...configuration} />}
      <style jsx global>{`
        html, body { margin: 0; padding: 0; background: ${theme.background}; color: ${theme.foreground}; }
        p { font: 12px sans-serif; margin: 4px 0; }
      `}</style>
    </>
  );
}
