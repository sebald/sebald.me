import { Picker, PickerItem, PickerItemDetail } from '@sebald/blip-ui';

import { useGame } from '../game/state';

export const Party = () => {
  const game = useGame();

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

      <Picker label="Members">
        {game.party.map(m => (
          <PickerItem
            key={m.id}
            id={m.id}
            note={`HP ${m.hp}/${m.maxHp} · MP ${m.mp}/${m.maxMp}`}
            // Nothing to do with a member yet
            onSelect={() => {}}
          >
            {m.name}
            <PickerItemDetail>
              {m.role}, Lv {m.level}
            </PickerItemDetail>
          </PickerItem>
        ))}
      </Picker>
    </div>
  );
};
