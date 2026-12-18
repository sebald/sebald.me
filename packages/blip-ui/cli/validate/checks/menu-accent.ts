import type { Check } from '../check.ts';
import { blip, holds, owned, WINDOWS, at } from '../helpers.ts';

/**
 * P-MENU-SCREEN-3: a menu screen (a `Screen` with a `ScreenTitle` and one
 * window of a `Picker` whose items are written out, two or more besides
 * Back) with no item marked `variant="accent"`. A list made from data (one
 * `PickerItem` in a `.map`) is not a menu of the screen's actions
 */
export default {
  name: 'menu-accent',
  run: context =>
    blip(context, 'Screen')
      .filter(screen => holds(context, screen, 'ScreenTitle'))
      .flatMap(screen => {
        const windows = owned(context, screen).filter(
          el => el.blip && WINDOWS.includes(el.name),
        );
        if (windows.length !== 1) return [];
        const pickers = context
          .descendants(windows[0]!)
          .filter(el => el.blip && el.name === 'Picker');
        if (pickers.length !== 1) return [];
        const items = context
          .descendants(pickers[0]!)
          .filter(el => el.blip && el.name === 'PickerItem');
        const variants = items.map(el => context.value(el, 'variant'));
        if (variants.includes('accent')) return [];
        // A computed variant may be the accent
        if (
          items.some(
            el =>
              el.attrs.has('variant') &&
              variants[items.indexOf(el)] === undefined,
          )
        )
          return [];
        const entries = items.filter((_, i) => variants[i] !== 'back');
        if (entries.length < 2) return [];
        return [
          at(
            pickers[0]!,
            'This menu screen marks no item: give its main one (Continue, Start, the way on) variant="accent", and none else.',
          ),
        ];
      }),
} satisfies Check;
