'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { demoFor } from '../lib/attract';
import { type Look, MODES, SCENE_OF, characterById } from '../lib/characters';
import { type DuelState, createDuel } from '../lib/duel';
import {
  type ScreenName,
  duelEnded,
  duelStarted,
  gameOpened,
  modeChanged,
  runContinued,
  runFinished,
  runStarted,
  saveErased,
} from '../lib/events';
import { type Role, poolPairs } from '../lib/lines';
import { type Ending, duelSetupFor, endingsFor, nextSlot } from '../lib/run';
import {
  type Save,
  type SavedRun,
  emptySave,
  finishDuel,
  loadSave,
  openRun,
  resetSave,
  setMode,
  startRun,
  writeSave,
} from '../lib/save';
import { preloadRoom } from './arena-sheets';
import { DuelScreen } from './duel-screen';
import { ResultScreen } from './result';
import { RosterScreen } from './roster';
import { SelectScreen } from './select';
import { TitleScreen } from './title';
import { useTrack } from './tracking';
import { useMusic } from './use-sound';

type Screen =
  | { name: 'title'; start?: 'splash' | 'menu' }
  | { name: 'attract'; seed: number }
  | { name: 'select' }
  | { name: 'roster' }
  /** `nth`: a rematch is a duel of its own, the same seed or not */
  | { name: 'duel'; index: number; seed: number; nth: number }
  | { name: 'result' };

const ENDING_LABELS: Record<Exclude<Ending['kind'], 'next'>, string> = {
  retry: 'Try again',
  result: 'See the result',
  roster: 'Back to the roster',
};

export const Pushback = () => {
  const [loaded] = useState(loadSave);
  const [save, setSave] = useState<Save>(() => loaded ?? emptySave());
  const [screen, setScreen] = useState<Screen>({ name: 'title' });
  const track = useTrack();

  // Persist only after a change: visiting without playing must not write an
  // empty save over storage or flip the next visit into a returning one
  const initialSave = useRef(save);
  useEffect(() => {
    if (save !== initialSave.current) writeSave(save);
  }, [save]);

  const shown: ScreenName | null =
    screen.name === 'attract'
      ? null
      : screen.name !== 'title' && screen.name !== 'select' && !save.run
        ? 'select'
        : screen.name;
  // Once per screen shown (React may run an effect twice on mount; the
  // refs stay), the game's opening before the first
  const opened = useRef(false);
  const lastShown = useRef<string | null>(null);
  const nth = screen.name === 'duel' ? screen.nth : 0;
  useEffect(() => {
    if (!opened.current) {
      opened.current = true;
      track(gameOpened(loaded ?? emptySave(), loaded !== null));
    }
    const key = `${shown}-${nth}`;
    if (!shown || key === lastShown.current) return;
    lastShown.current = key;
    track({ type: 'screen', name: shown });
  }, [shown, nth, track, loaded]);

  useMusic(
    screen.name === 'duel'
      ? undefined
      : screen.name === 'result'
        ? 'result'
        : 'title',
    screen.name === 'attract',
  );

  const toRoster = useCallback(() => setScreen({ name: 'roster' }), []);
  const toTitle = useCallback(() => setScreen({ name: 'title' }), []);
  const toMenu = useCallback(
    () => setScreen({ name: 'title', start: 'menu' }),
    [],
  );
  const toAttract = useCallback(
    () => setScreen({ name: 'attract', seed: Date.now() % 100_000 }),
    [],
  );
  const toSelect = useCallback(() => setScreen({ name: 'select' }), []);

  const confirmRole = (role: Role, look: Look) => {
    track(runStarted(save, role, look));
    setSave(startRun(save, role, look));
    toRoster();
  };

  const recordResult = (index: number, duel: DuelState) => {
    const next = finishDuel(save, index, duel);
    track(duelEnded(duel));
    track(runFinished(save, next));
    setSave(next);
    // The card offers the next colleague: their room, as the roster loads it
    const slot = next.run?.run.slots[nextSlot(next.run)];
    if (slot) preloadRoom(SCENE_OF[characterById(slot.character).role]);
  };

  const play = (run: SavedRun, index: number) => {
    track(duelStarted(run, index, save.mode));
    setScreen({ name: 'duel', index, seed: Date.now(), nth: nth + 1 });
  };

  const goOn = (run: SavedRun, index: number, ending: Ending) => {
    if (ending.kind === 'next') play(run, ending.index);
    else if (ending.kind === 'retry') play(run, index);
    else if (ending.kind === 'result') setScreen({ name: 'result' });
    else toRoster();
  };

  const select = (
    <SelectScreen
      shipped={save.shipped}
      onConfirm={confirmRole}
      onBack={toTitle}
    />
  );
  const open = openRun(save);
  const { run } = save;

  switch (screen.name) {
    case 'title':
      return (
        <TitleScreen
          start={screen.start}
          mode={save.mode}
          onMode={mode => {
            track(modeChanged(save, mode));
            setSave(setMode(save, mode));
          }}
          onStart={toSelect}
          onContinue={() => {
            if (open) track(runContinued(open, save.mode));
            toRoster();
          }}
          running={
            open
              ? {
                  role: open.role,
                  look: open.look,
                  beaten: Object.keys(open.beaten).length,
                  slots: open.run.slots.length,
                }
              : undefined
          }
          save={{
            running: open?.role,
            shipped: Object.keys(save.shipped).length,
            lines: poolPairs(save.glossary).length,
          }}
          glossary={save.glossary}
          onErase={() => {
            track(saveErased(save));
            setSave(resetSave(save));
          }}
          onAttract={toAttract}
        />
      );
    case 'attract': {
      const demo = demoFor(screen.seed);
      return (
        <DuelScreen
          key={`demo-${screen.seed}`}
          look={demo.look}
          initial={createDuel(demo.setup)}
          play="demo"
          onEnd={toTitle}
          onBack={toMenu}
        />
      );
    }
    case 'select':
      return select;
    case 'roster':
      if (!run) return select;
      return (
        <RosterScreen
          run={run}
          onPlay={index => play(run, index)}
          onResult={() => setScreen({ name: 'result' })}
          onBack={toTitle}
        />
      );
    case 'duel':
      if (!run) return select;
      return (
        <DuelScreen
          // Not by the run's attempts: they go up while the duel still shows
          key={screen.nth}
          look={run.look}
          initial={createDuel(
            duelSetupFor(run, screen.index, {
              seed: screen.seed,
              silence: true,
              buddy: MODES[save.mode].buddy,
              rules: MODES[save.mode].rules,
              mode: save.mode,
            }),
          )}
          onDecided={duel => recordResult(screen.index, duel)}
          endings={won =>
            endingsFor(run, screen.index, won).map(ending => ({
              id: ending.kind,
              label:
                ending.kind === 'next'
                  ? `Next: ${characterById(run.run.slots[ending.index]!.character).name}`
                  : ENDING_LABELS[ending.kind],
              onSelect: () => goOn(run, screen.index, ending),
            }))
          }
          onBack={toRoster}
        />
      );
    case 'result':
      if (!run) return select;
      return (
        <ResultScreen
          run={run}
          glossary={save.glossary}
          onBack={toRoster}
          onNewRun={run.finished ? toSelect : undefined}
        />
      );
  }
};
