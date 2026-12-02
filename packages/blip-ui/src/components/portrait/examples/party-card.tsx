import { Readout } from '../../readout/readout';
import { Window } from '../../window/window';
import { Portrait, PortraitFallback, PortraitImage } from '../portrait';

/** A tiny picture file (a paper square on blue), standing for the game's art */
const PICTURE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 4' shape-rendering='crispEdges'%3E%3Crect width='4' height='4' fill='%236ec3f2'/%3E%3Crect x='1' y='1' width='2' height='2' fill='%23f6f3e8'/%3E%3C/svg%3E";

/**
 * Two party members as readout windows (no input, so no `Legend`). Mira's
 * art is a picture file with her initials until it loads; Odo has only the
 * initials. The name and the state are words beside each portrait
 */
export function PartyCard() {
  return (
    <div className="flex flex-wrap items-start gap-section">
      <Window>
        <div className="flex items-start gap-regular">
          <Portrait>
            <PortraitImage src={PICTURE} />
            <PortraitFallback>MI</PortraitFallback>
          </Portrait>
          <div className="grid gap-related">
            <span>Mira</span>
            <Readout value={42} max={50}>
              HP
            </Readout>
          </div>
        </div>
      </Window>
      <Window>
        <div className="flex items-start gap-regular">
          <Portrait state="fallen">
            <PortraitFallback>OD</PortraitFallback>
          </Portrait>
          <div className="grid gap-related">
            <span>Odo, fallen</span>
            <Readout value={0} max={50}>
              HP
            </Readout>
          </div>
        </div>
      </Window>
    </div>
  );
}
