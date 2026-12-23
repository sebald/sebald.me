import { useEffect, useState } from 'react';

import { useGame } from '../game/state';

export const Party = () => {
  const game = useGame();
  const [cursor, setAt] = useState(0);
  const members = game.party;
  const at = Math.min(cursor, Math.max(members.length - 1, 0));

  // The party listens on the window, as the pack does. Nothing to do with a
  // member yet, so Enter does nothing
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!members.length) return;
      if (e.key === 'ArrowDown')
        setAt(a => (Math.min(a, members.length - 1) + 1) % members.length);
      else if (e.key === 'ArrowUp')
        setAt(
          a =>
            (Math.min(a, members.length - 1) + members.length - 1) %
            members.length,
        );
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [members.length]);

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
        {members.map((m, i) => (
          <div
            key={m.id}
            onClick={() => setAt(i)}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 'calc(var(--px) * 3)',
              cursor: 'pointer',
              padding: 'calc(var(--px) * 2) calc(var(--px) * 3)',
              background: i === at ? 'var(--bui-frame-dim)' : 'transparent',
              color: i === at ? 'var(--bui-text-selected)' : 'var(--bui-text)',
            }}
          >
            <span>
              {i === at ? '> ' : '  '}
              {m.name}{' '}
              <span style={{ opacity: 0.7 }}>
                {m.role}, Lv {m.level}
              </span>
            </span>
            <span>
              HP {m.hp}/{m.maxHp} · MP {m.mp}/{m.maxMp}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
