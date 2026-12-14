import { Pixels, usePixels } from '../../../providers/pixels';
import { Actions, Title } from '../../parts/parts';
import { Legend, Window } from '../../window/window';
import { Picker, PickerItem } from '../picker';

const noop = () => {};

/**
 * More items than fit: the list scrolls with the cursor, a pixel rail
 * beside it shows how far down it is, an arrow lit at each end with more,
 * and the position under it says which (`3 of 12`). Placed by hand on the
 * stage, as a HUD is; in a `Screen` the window takes the room the stage has
 */
export function ScrollingList() {
  const pixels = usePixels();
  // Upright the window spans the stage and shows more rows
  return (
    <Pixels
      {...pixels}
      className="bg-(--bui-ground)"
      style={{
        width: `calc(var(--px) * ${pixels.tall ? 320 : 160})`,
        height: `calc(var(--px) * ${pixels.tall ? 172 : 110})`,
      }}
    >
      <Window className="absolute top-[calc(var(--px)*6)] left-[calc(var(--px)*30)] h-[calc(var(--px)*80)] w-[calc(var(--px)*100)] tall:inset-x-[calc(var(--px)*6)] tall:h-[calc(var(--px)*160)] tall:w-auto">
        <Title>Colleagues</Title>
        <Actions>
          <Picker position>
            {Array.from({ length: 12 }, (_, i) => (
              <PickerItem key={i} id={`item-${i}`} onSelect={noop}>
                Colleague {i + 1}
              </PickerItem>
            ))}
          </Picker>
        </Actions>
        <Legend
          keys={[
            ['↑↓', 'choose'],
            ['Enter', 'confirm'],
          ]}
          touch="Tap a line"
        />
      </Window>
    </Pixels>
  );
}
