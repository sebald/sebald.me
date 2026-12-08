import { useEffect, useState } from 'react';

import { ITEMS } from '../game/data';
import { useGame } from '../game/state';

export const Pack = () => {
  const game = useGame();
  const [cursor, setAt] = useState(0);
  const entries = game.pack.map(entry => ({
    ...entry,
    id: entry.item,
    item: ITEMS.find(item => item.id === entry.item),
  }));
  // Using up the last of an item removes its row: stay on the list
  const at = Math.min(cursor, Math.max(entries.length - 1, 0));
  const current = entries[at];

  // The pack listens on the window, as the camp does
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!entries.length) return;
      if (e.key === 'ArrowDown')
        setAt(a => (Math.min(a, entries.length - 1) + 1) % entries.length);
      else if (e.key === 'ArrowUp')
        setAt(
          a =>
            (Math.min(a, entries.length - 1) + entries.length - 1) %
            entries.length,
        );
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entries.length]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 'calc(var(--px) * 4)',
        padding: 'calc(var(--px) * 6)',
        paddingBottom: 'calc(var(--px) * 6 + var(--bui-bar))',
        background: 'var(--bui-surface)',
        color: 'var(--bui-text)',
        fontFamily: 'Georgia, serif',
        fontSize: '0.85em',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          fontSize: '1.2em',
          fontWeight: 'bold',
          color: 'var(--bui-heading)',
          borderBottom: '2px solid var(--bui-frame)',
          paddingBottom: 'calc(var(--px) * 2)',
        }}
      >
        Pack
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'calc(var(--px) * 1)',
        }}
      >
        {entries.map((entry, i) => (
          <div
            key={entry.id}
            onClick={() => setAt(i)}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              cursor: 'pointer',
              padding: 'calc(var(--px) * 2) calc(var(--px) * 3)',
              background: i === at ? 'var(--bui-surface-light)' : 'transparent',
              color: i === at ? 'var(--bui-text-selected)' : 'var(--bui-text)',
            }}
          >
            <span>
              {i === at ? '> ' : '  '}
              {entry.item?.name}
            </span>
            <span>×{entry.count}</span>
          </div>
        ))}
      </div>

      <div
        style={{ fontStyle: 'italic', color: 'var(--bui-muted)', minHeight: '2.4em' }}
      >
        {current?.item?.description}
      </div>
    </div>
  );
};
