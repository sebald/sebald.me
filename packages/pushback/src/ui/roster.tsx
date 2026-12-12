'use client';

import {
  usePixels,
  Legend,
  Picker,
  PickerItem,
  ScreenTitle,
  Stamp,
  stampSize,
  Window,
} from '@sebald/blip-ui';
import { type PropsWithChildren, type ReactNode, useEffect } from 'react';

import { SCENE_OF, bossIndex, characterById } from '../lib/characters';
import { ROLE_LABELS } from '../lib/lines';
import { bossUnlocked, canPlay, nextSlot } from '../lib/run';
import type { SavedRun } from '../lib/save';
import { PLAYER_SHEETS } from '../lib/sprites';
import { Controls, useBack } from './controls';
import { Backdrop, preloadRoom } from './frame';
import { PALETTE } from './palette';
import { Portrait } from './portrait';
import { Stage, px } from './stage';
import { cn } from './styles.utils';

/** The run window is centred between here, under the title and its line, and the legend */
const LIST_TOP = 40;

interface RosterScreenProps {
  run: SavedRun;
  onPlay: (index: number) => void;
  onResult: () => void;
  onBack: () => void;
}

const tierLabel = (tier: 1 | 2 | 3 | 'boss') =>
  tier === 'boss' ? 'Boss' : `Tier ${tier}`;

/** The thin frame round a headshot: a dim line, then ink */
const FRAME = `0 0 0 var(--px) ${PALETTE.frameDim}, 0 0 0 calc(var(--px) * 2) ${PALETTE.ink}`;

/** The headshot is the head square less this on every side: 16 by 16 */
const FACE_INSET = 4;

/** The stamp over a beaten face sits this far above the headshot's bottom edge */
const STAMP_BOTTOM = 1;

/** DONE in red over a beaten face, FLAWLESS in gold, centred on it */
const BeatenStamp = ({ flawless }: { flawless: boolean }) => {
  const word = flawless ? 'FLAWLESS' : 'DONE';
  const face = 24 - FACE_INSET * 2;
  return (
    <Stamp
      word={word}
      variant={flawless ? 'primary' : 'danger'}
      className="absolute"
      style={{
        left: px((face - stampSize(word).width) / 2),
        bottom: px(STAMP_BOTTOM),
      }}
    />
  );
};

/** The icon column, round the headshot */
const ICON_WIDTH = 30;

/**
 * One line of the run: an icon (the colleague's face, stamped once
 * beaten), the name and what is on the right
 */
const Row = ({
  markLabel,
  icon,
  aside,
  children,
}: PropsWithChildren<{
  /** What the stamp on the icon says, for a screen reader */
  markLabel?: string;
  icon?: ReactNode;
  aside?: string;
}>) => (
  <span className="flex items-center gap-[calc(var(--px)*3)]">
    {markLabel && <span className="sr-only">{markLabel}, </span>}
    <span
      className="flex shrink-0 justify-center"
      style={{ width: px(ICON_WIDTH) }}
    >
      {icon}
    </span>
    <span className="flex-1">{children}</span>
    {aside && <span className="text-[0.8em] text-(--pb-muted)">{aside}</span>}
  </span>
);

/**
 * The run as a roster: the colleagues in order with ticks and stars in
 * one window as large as the list. Only this run: the glossary, which
 * outlives the runs, is on the title's menu.
 */
export const RosterScreen = ({
  run,
  onPlay,
  onResult,
  onBack,
}: RosterScreenProps) => {
  const next = nextSlot(run);

  // The next duel's room, so the duel opens in it (the title has
  // loaded the cast)
  const { crisp } = usePixels();
  const nextCharacter = next >= 0 ? run.run.slots[next]!.character : null;
  useEffect(() => {
    if (!nextCharacter) return;
    const character = characterById(nextCharacter);
    preloadRoom(SCENE_OF[character.role], crisp);
  }, [nextCharacter, crisp]);

  const back = useBack(onBack);

  const items = run.run.slots.map((slot, index) => {
    const character = characterById(slot.character);
    const beaten = run.beaten[index];
    const locked = index === bossIndex(run.run) && !bossUnlocked(run);
    return (
      <PickerItem
        key={index}
        id={String(index)}
        disabled={!canPlay(run, index)}
        // In order: the one waiting names who is up first
        note={
          locked
            ? 'Beat the three colleagues first. The Stakeholder only sees you after.'
            : !canPlay(run, index) && next >= 0
              ? `One at a time: beat ${characterById(run.run.slots[next]!.character).name} first.`
              : undefined
        }
        onSelect={() => onPlay(index)}
      >
        <Row
          markLabel={
            beaten
              ? beaten.flawless
                ? 'beaten flawless'
                : 'beaten'
              : undefined
          }
          icon={
            // Locked, the Stakeholder is a faded face in its frame;
            // beaten, the face is stamped, gold when flawless
            <span className="relative block" style={{ boxShadow: FRAME }}>
              <span
                className={cn('block', locked && 'brightness-50 grayscale')}
              >
                <Portrait
                  sheet={character.sheet}
                  scale={1}
                  inset={FACE_INSET}
                />
              </span>
              {beaten && <BeatenStamp flawless={beaten.flawless} />}
            </span>
          }
          aside={locked ? 'locked' : tierLabel(slot.slot.tier)}
        >
          {character.name}
        </Row>
      </PickerItem>
    );
  });

  return (
    <Stage label="Pushback, roster">
      {/* The corner office, dimmed, behind the window */}
      <Backdrop />

      <ScreenTitle blurb="Beat your colleagues in order. The Stakeholder waits at the end.">
        {`Your run as ${ROLE_LABELS[run.role]}`}
      </ScreenTitle>

      {/* The run, centred, the window as large as the list; 160 wide at most:
          that leaves 80 on each side, exactly a Picker note (72) and its gap
          of 4 on either side, so a row's note sits beside it, not over it */}
      <div
        className="absolute inset-x-0 flex items-center justify-center"
        style={{
          top: px(LIST_TOP),
          bottom: `calc(var(--bui-bar) + ${px(14)})`,
        }}
      >
        <Window className="max-h-full w-[calc(var(--px)*160)] text-[1.15em] tall:w-[calc(var(--px)*296)] tall:text-[1em]">
          <Picker
            label="Opponents in run order"
            initial={next >= 0 ? String(next) : 'result'}
            className="gap-0"
          >
            {items}
            {run.finished && (
              <PickerItem id="result" onSelect={onResult}>
                {/* The player's own face closes the list, framed as theirs */}
                <Row
                  icon={
                    <span className="block" style={{ boxShadow: FRAME }}>
                      <Portrait
                        sheet={PLAYER_SHEETS[run.role][run.look]}
                        scale={1}
                        inset={FACE_INSET}
                      />
                    </span>
                  }
                >
                  Result card
                </Row>
              </PickerItem>
            )}
          </Picker>
        </Window>
      </div>

      <Legend
        keys={[
          ['↑↓', 'choose'],
          ['Enter', 'play'],
          ['Esc', 'back'],
          ['M', 'sound'],
        ]}
        touch="Tap a colleague to play"
      />
      <Controls escape={{ kind: 'back', onPress: back }} />
    </Stage>
  );
};
