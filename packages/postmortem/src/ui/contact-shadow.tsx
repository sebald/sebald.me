import { artPx } from './sprite';
import type { Stand } from './stand';

/** What a piece or a figure casts where it meets the floor, a little to the right as the light falls */
export const ContactShadow = ({ stand }: { stand: Stand }) =>
  stand.shadow !== null && (
    <span
      aria-hidden
      className="pointer-events-none absolute rounded-[50%] bg-[rgb(52_40_96/0.26)]"
      style={{
        left: `calc(50% + ${artPx(1 - stand.shadow.width / 2)})`,
        bottom: artPx(stand.bottom - stand.shadow.height / 2),
        width: artPx(stand.shadow.width),
        height: artPx(stand.shadow.height),
      }}
    />
  );
