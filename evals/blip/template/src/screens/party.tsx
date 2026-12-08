import { useEffect, useState } from 'react';

import { useGame } from '../game/state';

export const Party = () => {
  const game = useGame();
  const [at, setAt] = useState(0);
  const current = game.party[at];

  // The party screen listens on the window, as the camp does
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = game.party.length;
      if (e.key === 'ArrowDown') setAt(a => (a + 1) % n);
      else if (e.key === 'ArrowUp') setAt(a => (a + n - 1) % n);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game.party.length]);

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
        Party
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'calc(var(--px) * 1)',
        }}
      >
        {game.party.map((m, i) => (
          <div
            key={m.id}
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
              {m.name}
            </span>
            <span style={{ opacity: 0.8 }}>
              {m.role}, Lv {m.level}
            </span>
          </div>
        ))}
      </div>

      {current && (
        <div style={{ color: 'var(--bui-muted)' }}>
          HP {current.hp}/{current.maxHp} · MP {current.mp}/{current.maxMp}
        </div>
      )}
    </div>
  );
};
