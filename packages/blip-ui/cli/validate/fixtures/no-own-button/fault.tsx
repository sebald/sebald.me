import { PixelIcon } from '@sebald/blip-ui';

export const Camp = ({ names, muted, sell }: { names: string[]; muted: boolean; sell: () => void }) => (
  <div>
    <button onClick={sell}>Sell</button>
    <button type="button" aria-pressed={muted}>{muted ? 'Music off' : 'Music on'}</button>
    <button type="button" role="tab"><span>Items</span></button>
    {names.map(name => (
      <button key={name}>{name}</button>
    ))}
    <button aria-label="Pause"><PixelIcon icon="pause" /></button>
    <input type="submit" value="Save" />
  </div>
);

// expect: C-BUTTON-6 @ 5
// expect: C-BUTTON-6 @ 6
// expect: C-BUTTON-6 @ 7
// expect: C-BUTTON-6 @ 9
// expect: C-BUTTON-6 @ 11
// expect: C-BUTTON-6 @ 12
