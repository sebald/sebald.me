'use client';

import {
  Face,
  FaceInfo,
  FaceMark,
  FaceName,
  Faces,
  KeyCap,
  Portrait,
  usePixels,
} from '@sebald/blip-ui';
import { useRef } from 'react';

import type { CastId, Incident } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { cardName, FaceTile, shortName } from './cast';
import { type EndingPhase, NAMES_THEM, NOT_THEM } from './ending';
import { pointAt } from './floating-ghost';
import { CrossFace, MaybeSign, PlacedPin } from './marks';
import { useFaceTile } from './sprite';
import { SHORT_ROWS } from './stage';
import { cn } from './styles.utils';

interface CastRowProps {
  incident: Incident;
  board: BoardState;
  tags: ReadonlyMap<string, string>;
  selected: CastId | null;
  /** The X is picked: nobody in the row is */
  crossing: boolean;
  /** Whether the one selected is only a maybe; null where nobody can be */
  maybe: boolean | null;
  /** A long hint lies over the names: none, rather than their upper edges */
  nameless?: boolean;
  /** Everything fits: a press names the culprit instead of picking who is next */
  ending: EndingPhase | null;
  /** Named already, and it was not them */
  denied: readonly CastId[];
  /** People the statement looked at names */
  pointed: readonly CastId[];
  /** `byPointer`: with a mouse or a finger, not by a key */
  onSelect: (member: CastId, byPointer: boolean) => void;
  onCross: () => void;
  /** Day One: whose turn has come; the others can't be picked yet */
  canPick: (member: CastId) => boolean;
  /** Day One: the X comes with the first beat that asks for one */
  canCross: boolean;
  /** The person under the pointer or the keyboard's focus, or null when it leaves */
  onLook: (member: CastId | null) => void;
}

/**
 * A face's art on a phone, its border outside: 46 CSS pixels with it at 360
 * wide, over a thumb's 44, and enough for a name of seven letters. At 320 a
 * full cast and the X have room for 42. On the wide stage `useFaceTile`
 */
const TALL_TILE = 'tall:[--tile:clamp(calc(42px-var(--px)*2),12.2vw,2.875rem)]';

/**
 * The cast under the board: each face, the name and its number key, so a
 * statement's name finds its face. Press one (or its number) to
 * pick who the next press on the board is about. Placed people stay in the
 * row, darker under a map pin, and keep their key, which is how to move them.
 * The X beside them is one more thing to pick: one frame says what a press
 * does, with no mode beside it. Dashed it is a maybe: the picked face
 * pressed again
 */
export const CastRow = ({
  incident,
  board,
  tags,
  selected,
  crossing,
  maybe,
  nameless = false,
  ending,
  denied,
  pointed,
  canPick,
  canCross,
  onSelect,
  onCross,
  onLook,
}: CastRowProps) => {
  const row = useRef<HTMLDivElement>(null);
  const { style, crop } = useFaceTile(row, incident.cast.length + 1);
  const { tall, rows } = usePixels();
  // Every pixel of height is the statement's there
  const short = tall && rows < SHORT_ROWS;
  const name = cn(
    WHOLE_LETTERS,
    nameless && 'invisible',
    // Just clear of a picked one's border, which grows by a stage pixel
    short && 'leading-[0.85] tall:pt-[calc(var(--px)+1px)]',
  );
  const info = nameless ? 'invisible' : undefined;
  return (
    <div
      ref={row}
      data-point={pointAt.faces}
      style={style}
      className={cn(
        'flex self-stretch [--apart:max(7px,calc(var(--px)*3))] tall:-mx-[calc(var(--px)*6)]',
        TALL_TILE,
      )}
    >
      {/* Around the X too, so its name is no larger than the others; a group in it keeps the cast apart from it */}
      <Faces aria-label="Put on the board" className="flex w-auto grow gap-0">
        <div
          role="group"
          aria-label="Cast"
          // A share of the free room for each gap in here and one for the X's,
          // which is wider by `--apart`
          style={{ flexGrow: incident.cast.length - 1 }}
          className="flex justify-between"
        >
          {incident.cast.map((member, i) => {
            const placed = board.placements.has(member.id);
            const target = member.id === incident.target;
            const picked = !crossing && member.id === selected;
            const sign = picked && !placed ? maybe : null;
            const waits = !canPick(member.id);
            const isPointed = pointed.includes(member.id);
            const bright =
              (!placed && !waits) ||
              isPointed ||
              (ending === 'asking' && !denied.includes(member.id)) ||
              (ending === 'named' && member.id === selected);
            return (
              <Face
                key={member.id}
                data-point={pointAt.cast(member.id)}
                chosen={picked && (sign ? 'maybe' : true)}
                done={placed}
                dimmed={!bright}
                disabled={waits}
                pointed={isPointed}
                aria-keyshortcuts={
                  [i < 9 && i + 1, sign !== null && 'N']
                    .filter(Boolean)
                    .join(' ') || undefined
                }
                aria-label={`${shortName(member.name)}${target ? ', the target' : ''}${sign ? ', maybe' : ''}, ${placed ? 'placed' : 'not placed'}${ending === 'asking' && !target ? `, ${denied.includes(member.id) ? NOT_THEM : NAMES_THEM}` : ''}`}
                onClick={event => onSelect(member.id, event.detail > 0)}
                onPointerEnter={() => onLook(member.id)}
                onPointerLeave={() => onLook(null)}
                onFocus={() => onLook(member.id)}
                onBlur={() => onLook(null)}
              >
                <Portrait className="size-(--tile)">
                  <FaceTile
                    member={member}
                    initials={tags.get(member.id)}
                    crop={crop}
                  />
                </Portrait>
                {/* At the question everyone is placed, and it would only cover faces */}
                {placed && ending === null && (
                  <FaceMark className={WHOLE_FACE}>
                    <PlacedPin />
                  </FaceMark>
                )}
                {sign !== null && (
                  <FaceMark className={WHOLE_FACE}>
                    <MaybeSign on={sign} />
                  </FaceMark>
                )}
                <FaceName className={name}>{cardName(member, tall)}</FaceName>
                <FaceInfo className={info}>
                  {i < 9 && <KeyCap>{`${i + 1}`}</KeyCap>}
                  {target && 'Target'}
                </FaceInfo>
              </Face>
            );
          })}
        </div>
        <div className="flex-[1_0_var(--apart)]" />
        <Face
          data-point={pointAt.button('x')}
          chosen={crossing}
          disabled={ending !== null || !canCross}
          aria-label="Cross out, for a cell where nobody was"
          onClick={onCross}
        >
          <Portrait className="size-(--tile)">
            <CrossFace />
          </Portrait>
          <FaceName className={name}>
            {tall ? 'Cross\nout' : 'Cross out'}
          </FaceName>
          <FaceInfo className={info}>
            <KeyCap>X</KeyCap>
          </FaceInfo>
        </Face>
      </Faces>
    </div>
  );
};

/**
 * Chrome on Linux draws each letter, 0.6 of its size wide, on the nearest
 * whole pixel: seven of 6.7 came out as 49, on a face of 48. So a letter stays
 * under the half above the whole pixels it has room for
 */
const WHOLE_LETTERS = [
  '[--whole:calc((round(down,100cqi/var(--longest,var(--letters)),1px)+0.45px)/0.6)]',
  '*:[--most:min(0.85em,var(--whole))] tall:*:[--most:min(0.75em,var(--whole))]',
].join(' ');

/** The game's marks hang in the face's upper corner, not at its lower edge */
const WHOLE_FACE = 'relative size-full';
