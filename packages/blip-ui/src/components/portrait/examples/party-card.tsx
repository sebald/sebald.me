import { Readout } from '../../readout/readout';
import { Window } from '../../window/window';
import { Portrait, PortraitFallback, PortraitImage } from '../portrait';

/** A picture file of a pixel face, standing for the game's art */
const PICTURE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'%3E%3Crect x='2' y='0' width='1' height='1' fill='%233d8fc9'/%3E%3Crect x='3' y='0' width='1' height='1' fill='%233d8fc9'/%3E%3Crect x='4' y='0' width='1' height='1' fill='%233d8fc9'/%3E%3Crect x='5' y='0' width='1' height='1' fill='%233d8fc9'/%3E%3Crect x='1' y='1' width='1' height='1' fill='%233d8fc9'/%3E%3Crect x='2' y='1' width='1' height='1' fill='%233d8fc9'/%3E%3Crect x='3' y='1' width='1' height='1' fill='%233d8fc9'/%3E%3Crect x='4' y='1' width='1' height='1' fill='%233d8fc9'/%3E%3Crect x='5' y='1' width='1' height='1' fill='%233d8fc9'/%3E%3Crect x='6' y='1' width='1' height='1' fill='%233d8fc9'/%3E%3Crect x='1' y='2' width='1' height='1' fill='%233d8fc9'/%3E%3Crect x='2' y='2' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='3' y='2' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='4' y='2' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='5' y='2' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='6' y='2' width='1' height='1' fill='%233d8fc9'/%3E%3Crect x='1' y='3' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='2' y='3' width='1' height='1' fill='%230b0d16'/%3E%3Crect x='3' y='3' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='4' y='3' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='5' y='3' width='1' height='1' fill='%230b0d16'/%3E%3Crect x='6' y='3' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='1' y='4' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='2' y='4' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='3' y='4' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='4' y='4' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='5' y='4' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='6' y='4' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='1' y='5' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='2' y='5' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='3' y='5' width='1' height='1' fill='%239a2c24'/%3E%3Crect x='4' y='5' width='1' height='1' fill='%239a2c24'/%3E%3Crect x='5' y='5' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='6' y='5' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='2' y='6' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='3' y='6' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='4' y='6' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='5' y='6' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='3' y='7' width='1' height='1' fill='%23d5d9e6'/%3E%3Crect x='4' y='7' width='1' height='1' fill='%23d5d9e6'/%3E%3C/svg%3E";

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
