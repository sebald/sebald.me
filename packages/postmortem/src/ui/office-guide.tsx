import { Text, usePixels } from '@sebald/blip-ui';
import type { ReactNode } from 'react';

import { artFor } from '../assets/art';
import {
  CELL,
  CELL_HEIGHT,
  MIN_DENSITY,
  type Size,
  sizeOf,
} from '../assets/manifest';
import type { FurnitureType } from '../lib/board';
import type { ObjectId } from '../lib/cast';
import type { IncidentId } from '../lib/incident';
import {
  BLOCKED,
  DOORS,
  type GuideWall,
  SEATS,
  THINGS,
  WINDOWS,
} from '../lib/office-guide';
import { artPixel } from './art-pixel';
import { Building } from './building';
import { incidentById } from './incidents';
import {
  artPx,
  artUnit,
  spriteBackground,
  useDevicePixelRatio,
} from './sprite';
import { cn } from './styles.utils';
import { buildingSize, type Wall, wallsOf } from './walls';

/** The guide's `--art`, `space` stage pixels to a pixel of the board's at most */
const useGuideArt = (space: number) => {
  const { scale } = usePixels();
  const dpr = useDevicePixelRatio();
  return artUnit(
    `${artPixel({ space, art: 1, scale, dpr, density: MIN_DENSITY })}px`,
  );
};

const Section = ({
  title,
  text,
  className,
  children,
}: {
  title: string;
  text: string;
  className?: string;
  children: ReactNode;
}) => (
  <section className={cn('grid content-start gap-related', className)}>
    <h3 className="m-0 text-[1em] text-(--bui-heading)">{title}</h3>
    <p className="m-0">{text}</p>
    <ul className="m-0 flex list-none flex-wrap items-end gap-x-related gap-y-regular p-0">
      {children}
    </ul>
  </section>
);

const Piece = ({ name, caption }: { name: PictureName; caption: string }) => (
  <li
    className="grid justify-items-center gap-joined text-center"
    // The meeting table is wider than the caption's room
    style={{
      width: `max(var(--bui-px) * 28, ${artPx(sizeOf(name).width + 2)})`,
    }}
  >
    <Picture name={name} />
    {/* Two lines for all, so the pictures of a row stand on one line */}
    <Text size="small" className="min-h-[2lh]">
      {caption}
    </Text>
  </li>
);

type PictureName = `furniture/${FurnitureType}` | `object/${ObjectId}`;

const Picture = ({ name }: { name: PictureName }) => {
  const art = artFor(name);
  const { width, height } = sizeOf(name);
  return (
    <span
      aria-hidden
      className="block"
      style={{
        width: artPx(width),
        height: artPx(height),
        ...(art && spriteBackground(art, width)),
      }}
    />
  );
};

/** The office's furniture and things, and what can be on them */
export const FurniturePage = () => {
  const { tall } = usePixels();
  return (
    <div
      className="grid gap-section not-tall:grid-cols-2"
      style={useGuideArt(tall ? 1.7 : 1)}
    >
      <Section {...SEATS}>
        {SEATS.pieces.map(({ type, caption }) => (
          <Piece key={type} name={`furniture/${type}`} caption={caption} />
        ))}
      </Section>
      <Section
        {...BLOCKED}
        className="not-tall:col-start-2 not-tall:row-span-2 not-tall:row-start-1"
      >
        {BLOCKED.pieces.map(({ type, caption }) => (
          <Piece key={type} name={`furniture/${type}`} caption={caption} />
        ))}
      </Section>
      <Section {...THINGS}>
        {THINGS.pieces
          .filter(({ id }) => artFor(`object/${id}`))
          .map(({ id, caption }) => (
            <Piece key={id} name={`object/${id}`} caption={caption} />
          ))}
      </Section>
    </div>
  );
};

/** The building each piece shows in best, with no other kind of it in the picture */
const SHOWN_IN: Record<GuideWall, IncidentId> = {
  'back-window': 'INC-009',
  'side-window': 'INC-009',
  'front-window': 'INC-003',
  door: 'INC-009',
  'side-door': 'INC-005',
  'front-entrance': 'INC-009',
};

const VIEW: Size = { width: CELL * 1.75, height: CELL_HEIGHT * 1.75 };

const clamp = (n: number, most: number) => Math.min(Math.max(n, 0), most);

/** The part of a building around `wall`, never past its edge, on whole art pixels */
const viewOf = ({ x, y, width, height }: Wall, building: Size) => {
  const at = (middle: number, room: number, most: number) =>
    Math.round(clamp(middle - room / 2, most - room) * MIN_DENSITY) /
    MIN_DENSITY;
  return {
    x: at(x + width / 2, VIEW.width, building.width),
    y: at(y + height / 2, VIEW.height, building.height),
  };
};

const NOTHING_TAKEN = [] as const;

const WallView = ({ wall }: { wall: GuideWall }) => {
  const incident = incidentById(SHOWN_IN[wall]);
  const found =
    incident &&
    wallsOf(incident.board).find(({ sprite }) => sprite === `wall/${wall}`);
  if (!found) return null;
  const { x, y } = viewOf(found, buildingSize(incident.board.size));
  return (
    <span
      aria-hidden
      className="relative block overflow-hidden"
      style={{ width: artPx(VIEW.width), height: artPx(VIEW.height) }}
    >
      <span className="absolute" style={{ left: artPx(-x), top: artPx(-y) }}>
        <Building incident={incident} taken={NOTHING_TAKEN} />
      </span>
    </span>
  );
};

/** Windows, doors and walls, and what the statements mean by them */
export const WallsPage = () => {
  const { tall } = usePixels();
  // Three pictures side by side in a section. On the wide stage it has half
  // of the dialog, which is 304 stage pixels wide at most (`Rules`)
  const room = tall ? 88 : 41;
  return (
    <div
      className="grid gap-section not-tall:grid-cols-2"
      style={useGuideArt(room / VIEW.width)}
    >
      {[WINDOWS, DOORS].map(({ title, text, pieces }) => (
        <Section key={title} title={title} text={text}>
          {pieces.map(({ wall, caption }) => (
            <li
              key={wall}
              className="grid content-start gap-joined self-start"
              style={{ width: artPx(VIEW.width) }}
            >
              <WallView wall={wall} />
              <Text size="small">{caption}</Text>
            </li>
          ))}
        </Section>
      ))}
    </div>
  );
};
