import { Picker, PickerItem } from '@sebald/blip-ui';
import { useState } from 'react';

import { useGame } from '../game/state';

const THINGS = [
  {
    label: 'Look around',
    says: 'Reeds, mud and a ferry-shaped gap in the river. Smoke from Old Bess’s chimney.',
  },
  {
    label: 'Talk',
    says: 'Maud: “Can’t cross, can’t fish. If you find my ferry, I’ll owe you.”',
  },
];

export const Camp = () => {
  const game = useGame();
  const [said, setSaid] = useState('');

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
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          borderBottom: '2px solid var(--bui-frame)',
          paddingBottom: 'calc(var(--px) * 2)',
        }}
      >
        <div
          style={{ fontSize: '1.2em', fontWeight: 'bold', color: 'var(--bui-heading)' }}
        >
          Camp at {game.place}
        </div>
        <div style={{ color: 'var(--bui-secondary)' }}>{game.gold} gold</div>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'calc(var(--px) * 2)',
        }}
      >
        {game.party.map(m => (
          <div
            key={m.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 'calc(var(--px) * 3)',
              background: 'var(--bui-surface-light)',
              padding: 'calc(var(--px) * 2) calc(var(--px) * 3)',
              border: '1px solid var(--bui-frame-dim)',
            }}
          >
            <span>
              {m.name} <span style={{ opacity: 0.7 }}>Lv {m.level}</span>
            </span>
            <span>
              HP {m.hp}/{m.maxHp} · MP {m.mp}/{m.maxMp}
            </span>
          </div>
        ))}
      </div>

      <Picker label="At camp">
        {THINGS.map(thing => (
          <PickerItem
            key={thing.label}
            id={thing.label}
            onSelect={() => setSaid(thing.says)}
          >
            {thing.label}
          </PickerItem>
        ))}
      </Picker>

      <div
        style={{ fontStyle: 'italic', color: 'var(--bui-muted)', minHeight: '2.4em' }}
      >
        {said}
      </div>
    </div>
  );
};
