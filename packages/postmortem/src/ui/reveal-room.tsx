import { artFor } from '../assets/art';
import { POSE_CELL, REVEAL, SCENE } from '../assets/manifest';
import { type CharacterId, isPerson } from '../lib/cast';
import type { CastId, CastMember, Incident } from '../lib/incident';
import { FEET_ROW } from './reveal-parts';
import { artPx, spriteBackground } from './sprite';

/** Wall and floor going on over and under the picture, in art pixels: more than the tallest phone shows */
const MORE = 400;

/** Where what it was about stands from the culprit's feet, in art pixels: a thing on the floor beside them, a person half behind them */
const THING = { left: 34, bottom: -3 } as const;
const COLLEAGUE = { left: 40, bottom: 5 } as const;

export const castOf = ({ cast }: Incident, id: CastId) =>
  cast.find(member => member.id === id)!;

/** Everyone is about 96 art pixels high, but two */
export const figureHeight = (character: CharacterId) =>
  character === 'designer-theo' ? 105 : character === 'leni' ? 60 : 96;

const Shadow = ({ x, y, width }: { x: number; y: number; width: number }) => (
  <span
    aria-hidden
    className="absolute bg-[rgb(52_40_96/0.26)] [clip-path:polygon(10%_0,90%_0,90%_25%,100%_25%,100%_75%,90%_75%,90%_100%,10%_100%,10%_75%,0_75%,0_25%,10%_25%)]"
    style={{
      left: artPx(x - width / 2),
      bottom: artPx(y - 2),
      width: artPx(width),
      height: artPx(4),
    }}
  />
);

const Figure = ({
  member,
  pose,
  x = 0,
  y = 0,
}: {
  member: CastMember;
  pose: keyof typeof POSE_CELL;
  x?: number;
  y?: number;
}) => {
  const sheet = isPerson(member.character)
    ? artFor(`reveal/${member.character}`)
    : undefined;
  if (!sheet) return null;
  const { cell } = sheet.meta;
  return (
    <span
      aria-hidden
      className="absolute"
      style={{
        left: artPx(x - REVEAL.width / 2),
        bottom: artPx(y),
        width: artPx(REVEAL.width),
        height: artPx(REVEAL.height),
        ...spriteBackground(
          {
            image: sheet.image,
            box: { x: POSE_CELL[pose] * cell.width, y: 0, ...cell },
          },
          REVEAL.width,
        ),
        imageRendering: 'pixelated',
      }}
    />
  );
};

/** What it was all about, at its picture's own size: half of it would break the pixels */
const Thing = ({
  member,
  at,
}: {
  member: CastMember;
  at: { left: number; bottom: number };
}) => {
  if (isPerson(member.character)) return null;
  const sprite = artFor(`object/${member.character}`);
  if (!sprite) return null;
  const { width, height } = sprite.box;
  return (
    <>
      <Shadow x={at.left + width / 2} y={at.bottom} width={width + 4} />
      <span
        aria-hidden
        className="absolute"
        style={{
          left: artPx(at.left),
          bottom: artPx(at.bottom),
          width: artPx(width),
          height: artPx(height),
          ...spriteBackground(sprite, width),
          imageRendering: 'pixelated',
        }}
      />
    </>
  );
};

interface RevealRoomProps {
  incident: Incident;
  pose: keyof typeof POSE_CELL;
  /** Where what it was about stands from the culprit's feet, in art pixels: a thing's left edge, a person's middle, and its bottom */
  targetAt?: { left: number; bottom: number };
  /**
   * How dark it is, 0 to 1
   * @default 0
   */
  shade?: number;
  /**
   * Only their outlines show
   * @default false
   */
  black?: boolean;
}

/**
 * The incident's room with the culprit and what it was about, all placed
 * from the culprit's feet: a point, put where they should stand by whoever
 * draws it. Larger than any window, which cuts it off. Lengths in `--art`
 */
export const RevealRoom = ({
  incident,
  pose,
  targetAt: at,
  shade = 0,
  black = false,
}: RevealRoomProps) => {
  const room = artFor(`scene/${incident.revealScene}`);
  if (!room) return null;
  const culprit = castOf(incident, incident.culprit);
  const target = castOf(incident, incident.target);
  const targetAt = at ?? (isPerson(target.character) ? COLLEAGUE : THING);
  const extent = {
    left: artPx(-SCENE.width / 2),
    top: artPx(-FEET_ROW - MORE),
    width: artPx(SCENE.width),
    height: artPx(SCENE.height + 2 * MORE),
  };
  // Two image pixels are one of the art: its first and its last row
  const row = room.box.height / SCENE.height;
  const figures = black ? { filter: 'brightness(0)' } : undefined;
  const dim = (
    <span
      aria-hidden
      className="absolute bg-black"
      style={{ ...extent, opacity: shade }}
    />
  );
  return (
    <>
      <span
        aria-hidden
        className="absolute box-border"
        style={{
          ...extent,
          // Its outer rows stretch over the borders, the rest fills the middle
          borderStyle: 'solid',
          borderColor: 'transparent',
          borderWidth: `${artPx(MORE + 1)} 0`,
          borderImage: `url(${room.image.src}) ${row} 0 fill / ${artPx(MORE + 1)} 0 stretch`,
          imageRendering: 'pixelated',
        }}
      />
      {black && dim}
      <span className="absolute" style={figures}>
        {isPerson(target.character) && (
          <>
            <Shadow x={targetAt.left} y={targetAt.bottom} width={40} />
            <Figure
              member={target}
              pose="idle"
              x={targetAt.left}
              y={targetAt.bottom}
            />
          </>
        )}
        <Shadow x={0} y={0} width={40} />
        <Figure member={culprit} pose={pose} />
        <Thing member={target} at={targetAt} />
      </span>
      {!black && shade > 0 && dim}
    </>
  );
};
