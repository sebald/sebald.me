import { Portrait, PortraitFallback, PortraitImage } from '../portrait';

/** A tiny picture file (a paper square on blue), standing for the game's art */
const PICTURE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 4' shape-rendering='crispEdges'%3E%3Crect width='4' height='4' fill='%236ec3f2'/%3E%3Crect x='1' y='1' width='2' height='2' fill='%23f6f3e8'/%3E%3C/svg%3E";

/**
 * Art that is a picture file: `PortraitImage` shows it once it has loaded,
 * and the `PortraitFallback`'s initials show until then. With no picture at
 * all, the initials alone
 */
export function WithFallback() {
  return (
    <div className="flex items-start gap-regular">
      <Portrait aria-label="Mira">
        <PortraitImage src={PICTURE} />
        <PortraitFallback>MI</PortraitFallback>
      </Portrait>
      <Portrait aria-label="Odo">
        <PortraitFallback>OD</PortraitFallback>
      </Portrait>
    </div>
  );
}
