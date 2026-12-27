'use client';

import {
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
import { preloadRoom } from './arena-sheets';
import { Controls, useBack } from './controls';
import { Backdrop } from './frame';
import { PALETTE } from './palette';
import { ArenaPortrait } from './portrait';
import { Stage, px } from './stage';
import { cn } from './styles.utils';

const LIST_TOP = 40;

interface RosterScreenProps {
  run: SavedRun;
  onPlay: (index: number) => void;
  onResult: () => void;
  onBack: () => void;
}

const tierLabel = (tier: 1 | 2 | 3 | 'boss') =>
  tier === 'boss' ? 'Boss' : `Tier ${tier}`;

const FRAME = `0 0 0 var(--px) ${PALETTE.frameDim}, 0 0 0 calc(var(--px) * 2) ${PALETTE.ink}`;

const FACE = 16;

// Over the frame's lower edge, clear of the next row's face
const STAMP_BOTTOM = -2;

const BeatenStamp = ({ flawless }: { flawless: boolean }) => {
  const word = flawless ? 'FLAWLESS' : 'DONE';
  return (
    <Stamp
      word={word}
      variant={flawless ? 'primary' : 'danger'}
      className="absolute"
      style={{
        left: px((FACE - stampSize(word).width) / 2),
        bottom: px(STAMP_BOTTOM),
      }}
    />
  );
};

// FLAWLESS, the widest stamp, fits between the cursor and the name
const ICON_WIDTH = stampSize('FLAWLESS').width;

const Row = ({
  markLabel,
  icon,
  aside,
  children,
}: PropsWithChildren<{
  markLabel?: string;
  icon?: ReactNode;
  aside?: string;
}>) => (
  <span className="flex items-center gap-[calc(var(--px)*3)]">
    {markLabel && <span className="sr-only">{markLabel}, </span>}
    <span
      // Closer to the cursor on a phone, or the longest names break
      className="flex shrink-0 justify-center tall:-ml-[calc(var(--px)*7)]"
      style={{ width: px(ICON_WIDTH) }}
    >
      {icon}
    </span>
    <span className="flex-1">{children}</span>
    {aside && <span className="text-[0.8em] text-(--pb-muted)">{aside}</span>}
  </span>
);

export const RosterScreen = ({
  run,
  onPlay,
  onResult,
  onBack,
}: RosterScreenProps) => {
  const next = nextSlot(run);

  const nextCharacter = next >= 0 ? run.run.slots[next]!.character : null;
  useEffect(() => {
    if (!nextCharacter) return;
    const character = characterById(nextCharacter);
    preloadRoom(SCENE_OF[character.role]);
  }, [nextCharacter]);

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
              : locked
                ? 'locked'
                : undefined
          }
          icon={
            <span className="relative block" style={{ boxShadow: FRAME }}>
              <span
                className={cn('block', locked && 'brightness-50 grayscale')}
              >
                <ArenaPortrait who={character.sheet} size={FACE} cut="close" />
              </span>
              {beaten && <BeatenStamp flawless={beaten.flawless} />}
            </span>
          }
          aside={tierLabel(slot.slot.tier)}
        >
          {character.name}
        </Row>
      </PickerItem>
    );
  });

  return (
    <Stage label="Pushback, roster">
      <Backdrop />

      <ScreenTitle blurb="Beat your colleagues in order. The Stakeholder waits at the end.">
        {`Your run as ${ROLE_LABELS[run.role]}`}
      </ScreenTitle>

      {/* The run, centred, the window as large as the list; 160 wide at most:
          that leaves 80 on each side, exactly a Picker note (72) and its gap
          of 4 on either side, so a row's note sits beside it, not over it.
          In ems where the words are at their floor and a stage pixel small:
          a wider stage has the room, and the names stay on one line */}
      <div
        className="absolute inset-x-0 flex items-center justify-center"
        style={{
          top: px(LIST_TOP),
          bottom: `calc(var(--bui-bar) + ${px(14)})`,
        }}
      >
        <Window className="max-h-full w-[max(calc(var(--px)*160),24em)] text-[1.15em] tall:w-[calc(var(--px)*296)] tall:text-[1em]">
          <Picker
            label="Opponents in run order"
            initial={next >= 0 ? String(next) : 'result'}
            className="gap-0"
          >
            {items}
            {run.finished && (
              <PickerItem id="result" onSelect={onResult}>
                <Row
                  icon={
                    <span className="block" style={{ boxShadow: FRAME }}>
                      <ArenaPortrait
                        who={PLAYER_SHEETS[run.role][run.look]}
                        size={FACE}
                        cut="close"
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
