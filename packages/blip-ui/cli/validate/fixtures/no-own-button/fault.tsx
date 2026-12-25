import { PixelIcon } from '@sebald/blip-ui';

declare const t: (key: string) => string;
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
    <button>{t('start')}</button>
    <button>{names.map(name => <span key={name}>{name}</span>)}</button>
  </div>
);

// expect: C-BUTTON-6 @ 6
// expect: C-BUTTON-6 @ 7
// expect: C-BUTTON-6 @ 8
// expect: C-BUTTON-6 @ 10
// expect: C-BUTTON-6 @ 12
// expect: C-BUTTON-6 @ 13
// expect: C-BUTTON-6 @ 14
// expect: C-BUTTON-6 @ 15
