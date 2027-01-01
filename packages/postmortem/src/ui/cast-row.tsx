'use client';

import {
  Face,
  FaceMark,
  Faces,
  KeyCap,
  Nameplate,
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
import { cn } from './styles.utils';
import { useTallBoard } from './use-tall-board';

interface CastRowProps {
  incident: Incident;
  board: BoardState;
  selected: CastId | null;
  next: CastId | null;
  /** The X is picked: nobody in the row is */
  crossing: boolean;
  /** Whether the one selected is only a maybe; null where nobody can be */
  maybe: boolean | null;
  /** A long hint lies over the names: none but the target's, rather than their upper edges */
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

/** On a phone a face is as large as a thumb, its border included. On the wide stage `useFaceTile` */
const TALL_TILE = 'tall:[--tile:44px]';

/** A face so wide, in CSS pixels, has “Production” on its plate in letters of 11 px, a smaller one only “Prod” */
const LONG_NAMES_FROM = 65;

/**
 * Each face has its name on a plate and its number key, so a statement's name
 * finds its face. Placed people stay in the row and keep their key, which is how to
 * move them. The X beside them is one more thing to pick, not a mode: one
 * frame says what a press does
 */
export const CastRow = ({
  incident,
  board,
  selected,
  next,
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
  const { style, crop, tile } = useFaceTile(row, incident.cast.length + 1);
  const { tall } = usePixels();
  const { names } = useTallBoard();
  const hasNames = !tall || names;
  const isShort = tall || (tile !== undefined && tile < LONG_NAMES_FROM);
  const name = nameless ? 'invisible' : undefined;
  return (
    <div
      ref={row}
      data-point={pointAt.faces}
      style={style}
      className={cn(
        'flex self-stretch [--apart:max(7px,calc(var(--px)*3))] tall:px-[2px]',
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
                className={cn(
                  picked &&
                    member.id === next &&
                    'tall:touch:motion-safe:[&>:is([data-slot=portrait],[data-slot=face-mark],[data-slot=nameplate],[data-slot=key-cap])]:animate-next-face',
                )}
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
                  <FaceTile member={member} crop={crop} />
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
                {i < 9 && <KeyCap aria-hidden>{`${i + 1}`}</KeyCap>}
                {target && (nameless || !hasNames) ? (
                  // Whole on the face, since a bubble may lie right under it, and
                  // as wide: a mark widens its face
                  <FaceMark className="w-0 min-w-full">
                    <Nameplate variant="special">
                      {cardName(member, isShort)}
                    </Nameplate>
                  </FaceMark>
                ) : (
                  hasNames && (
                    <Nameplate
                      variant={target ? 'special' : 'default'}
                      className={name}
                    >
                      {cardName(member, isShort)}
                    </Nameplate>
                  )
                )}
              </Face>
            );
          })}
        </div>
        <div className="flex-[1_0_var(--apart)]" />
        <Face
          data-point={pointAt.button('x')}
          chosen={crossing}
          disabled={ending !== null || !canCross}
          aria-keyshortcuts="X"
          // What it shows has to be in what it is called
          aria-label={`${tall ? 'X: cross' : 'Cross'} out, for a cell where nobody was`}
          onClick={onCross}
        >
          <Portrait className="size-(--tile)">
            <CrossFace />
          </Portrait>
          <KeyCap aria-hidden>X</KeyCap>
          {hasNames && (
            <Nameplate className={name}>{tall ? 'X' : 'Cross'}</Nameplate>
          )}
        </Face>
      </Faces>
    </div>
  );
};

/** The game's marks hang in the face's upper corner, not at its lower edge */
const WHOLE_FACE = 'relative size-full';
