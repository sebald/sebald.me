'use client';

import {
  Confirm,
  FLOOR,
  FeedbackProvider,
  Heading,
  Ledger,
  LedgerRow,
  Legend,
  Line,
  Picker,
  PickerItem,
  PickerSetting,
  SpeechBubble,
  TAIL_REACH,
  TIMER_SIZE,
  Text,
  Timer,
  Typewriter,
  Window,
  useReducedMotion,
  useAnnounce,
  useAnyKey,
  useKeys,
  useScale,
} from '@sebald/blip-ui';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';

import { DEMO_END_MS, DEMO_PICK_MS, demoAction } from '../lib/attract';
import { duelCue } from '../lib/audio/music';
import {
  GHOST,
  buddyLine,
  buddyRuledOut,
  buddyStep,
  ghostEnter,
} from '../lib/buddy';
import { type Look, SCENE_OF, STANDS } from '../lib/characters';
import {
  type DuelAction,
  type DuelState,
  type Side,
  isFlawless,
  reduce,
  showsHint,
  toLose,
  toWin,
} from '../lib/duel';
import { duelLeft, duelPaused } from '../lib/events';
import {
  BUDDY_MISS_BARK,
  HINT,
  MENU_PROMPTS,
  VERDICTS,
  inTurn,
  pairById,
} from '../lib/lines';
import { playerName } from '../lib/save';
import { PLAYER_SHEETS } from '../lib/sprites';
import {
  type Step,
  AMBIENT,
  LAYOUT,
  STAGE,
  barsLabel,
  counterText,
  holdFor,
  phraseText,
  posesFor,
  scriptFor,
  typedChars,
  typingDuration,
  viewFor,
} from '../lib/stage';
import type { BlipVoice } from './audio/effects';
import {
  cut,
  effect,
  getSettings,
  music,
  setMomentum,
  setPaused as setMusicPaused,
  speak,
  toggleSound,
} from './audio/engine';
import { Burst } from './burst';
import { Character } from './character';
import { Controls } from './controls';
import { DemoLabel } from './demo-label';
import type { FrameModel } from './draw';
import { Frame } from './frame';
import { Ghost } from './ghost';
import { Hud } from './hud';
import { type Call, RoundCall } from './round-call';
import { TALL_BAR, px } from './stage';
import { cn, cva } from './styles.utils';
import { useTrack } from './tracking';
import { feedback, useMusic, useSoundSettings, voiced } from './use-sound';

const DEMO_LABEL_Y = 44;

const HOLD_MS = 250;

const WINDOW_HEIGHT = LAYOUT.panel.y + LAYOUT.panel.height - (LAYOUT.feet + 2);

const WINDOW_X = LAYOUT.panel.x + 2;

const TALL_TOP = LAYOUT.band + 6;
const TALL_WINDOW = 380;

const tallLift = (rows: number, scale: number, height: number) =>
  Math.max(
    0,
    Math.floor((rows - (TALL_BAR + height) / scale - TALL_TOP - 3) / 2),
  );

const styles = {
  pause: cva({
    base: [
      'absolute inset-x-0 top-0 bottom-(--bui-bar) flex items-center justify-center bg-(--pb-bg)/80',
    ],
  }),
};

export interface DuelScreenProps {
  initial: DuelState;
  look: Look;
  onEnd: (duel: DuelState) => void;
  onBack: () => void;
  play?: 'player' | 'demo';
  className?: string;
}

interface Cursor {
  key: string;
  index: number;
  elapsed: number;
  skipped: boolean;
}

const atStart = (key: string): Cursor => ({
  key,
  index: 0,
  elapsed: 0,
  skipped: false,
});

interface Wrapped {
  duel: DuelState;
  before: DuelState;
}

const wrapped = (state: Wrapped, action: DuelAction): Wrapped => ({
  duel: reduce(state.duel, action),
  before: action.type === 'tick' ? state.before : state.duel,
});

const scriptKey = (state: DuelState) =>
  [
    state.phase,
    state.exchanges,
    state.turn,
    state.exchange?.phrase ?? '',
    state.outcome?.picked ?? '',
    state.hand.join(','),
    state.closer ?? '',
  ].join('|');

const prompt = (state: DuelState) =>
  state.phase === 'attack'
    ? MENU_PROMPTS[state.closer ? 'micDrop' : 'attack']
    : MENU_PROMPTS.defend;

export const DuelScreen = ({
  initial,
  look,
  onEnd,
  onBack,
  play = 'player',
  className,
}: DuelScreenProps) => {
  const demo = play === 'demo';
  const [{ duel: state, before: shownBefore }, act] = useReducer(
    wrapped,
    initial,
    duel => ({ duel, before: duel }),
  );
  const [storedCursor, setCursor] = useState<Cursor>(() =>
    atStart(scriptKey(initial)),
  );
  const [pause, setPause] = useState<'off' | 'menu' | 'leave'>('off');
  const paused = pause !== 'off';
  const track = useTrack();
  const [clock, setClock] = useState(0);
  const [whisperedOn, setWhisperedOn] = useState<number | null>(null);
  const [ghostAnim, setGhostAnim] = useState<{
    since: number;
    leaving: boolean;
  } | null>(null);
  const reduced = useReducedMotion();
  const { crop, tall, rows, scale: shownScale } = useScale();
  const sound = useSoundSettings();

  const stateRef = useRef(state);
  const clockRef = useRef(clock);
  useLayoutEffect(() => {
    stateRef.current = state;
    clockRef.current = clock;
  });

  const rootRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (demo) return;
    const frame = requestAnimationFrame(() => {
      rootRef.current
        ?.closest('[data-stage]')
        ?.scrollIntoView({ block: 'center', behavior: 'auto' });
    });
    return () => cancelAnimationFrame(frame);
  }, [demo]);

  const steps = useMemo(() => scriptFor(state), [state]);
  const key = scriptKey(state);
  const cursor = storedCursor.key === key ? storedCursor : atStart(key);

  const step: Step | undefined =
    steps[Math.min(cursor.index, steps.length - 1)];
  const typingDone =
    !step ||
    step.kind !== 'line' ||
    reduced ||
    cursor.skipped ||
    cursor.elapsed >= typingDuration(step.text);

  const advance = useCallback(() => {
    if (cursor.index + 1 < steps.length) {
      setCursor({ ...atStart(key), index: cursor.index + 1 });
      return;
    }
    const { phase } = stateRef.current;
    if (phase === 'intro') act({ type: 'begin' });
    else if (phase === 'resolve') act({ type: 'continue' });
  }, [steps.length, cursor.index, key, act]);

  const onStep = useCallback(
    (ms: number) => {
      setClock(c => c + ms);
      const current = steps[Math.min(cursor.index, steps.length - 1)];
      if (!current) return;
      const elapsed = cursor.elapsed + ms;
      switch (current.kind) {
        case 'line': {
          const typed = reduced ? 0 : typingDuration(current.text);
          const done = cursor.skipped ? cursor.elapsed : typed;
          if (elapsed >= done + holdFor(current.text, current.hold)) advance();
          else setCursor({ ...cursor, elapsed });
          break;
        }
        case 'reveal':
        case 'beat':
          if (elapsed >= current.ms) advance();
          else setCursor({ ...cursor, elapsed });
          break;
        case 'menu': {
          const s = stateRef.current;
          if (
            demo &&
            elapsed >= DEMO_PICK_MS &&
            cursor.elapsed < DEMO_PICK_MS
          ) {
            const move = demoAction(s, Math.random);
            if (move) act(move);
          }
          if (s.phase === 'defend') act({ type: 'tick', ms });
          if (
            s.phase === 'defend' &&
            s.setup.buddy === true &&
            buddyStep(s.silence?.elapsed ?? elapsed, s.silence?.limit ?? null) >
              0
          ) {
            setWhisperedOn(s.exchanges);
          }
          setCursor({ ...cursor, elapsed });
          break;
        }
        case 'wait':
          if (demo && elapsed >= DEMO_END_MS) onEnd(stateRef.current);
          else setCursor({ ...cursor, elapsed });
      }
    },
    [steps, cursor, reduced, advance, act, demo, onEnd],
  );

  useAnyKey(onBack, demo);

  const confirm = useCallback(() => {
    if (!step) return;
    if (step.kind === 'line' && !typingDone) {
      setCursor({ ...cursor, skipped: true });
    } else if (
      step.kind === 'line' ||
      step.kind === 'reveal' ||
      step.kind === 'beat'
    ) {
      advance();
    } else if (step.kind === 'wait') {
      onEnd(stateRef.current);
    }
  }, [step, typingDone, cursor, advance, onEnd]);

  useKeys(
    useMemo(
      () => ({
        Escape: () => {
          effect(paused ? 'cancel' : 'confirm');
          if (!paused) track(duelPaused(stateRef.current));
          setPause(paused ? 'off' : 'menu');
        },
        ...(paused || step?.kind === 'menu'
          ? {}
          : { Enter: confirm, ' ': confirm }),
      }),
      [paused, step?.kind, confirm, track],
    ),
    !demo && pause !== 'leave',
    true,
  );

  const buddyOn = state.setup.buddy === true;
  const buddy =
    buddyOn && (whisperedOn === null || whisperedOn === state.exchanges);
  const defending = state.phase === 'defend' && step?.kind === 'menu';
  const whisper =
    buddy && defending
      ? buddyStep(
          state.silence?.elapsed ?? cursor.elapsed,
          state.silence?.limit ?? null,
        )
      : 0;
  const missedAfterWhisper =
    buddyOn &&
    state.phase === 'resolve' &&
    whisperedOn === state.exchanges - 1 &&
    state.exchange?.by === 'opponent' &&
    state.outcome?.winner === 'opponent';
  const ghostLine: string | null = defending
    ? whisper > 0
      ? buddyLine(state.exchanges, state.setup.seed)
      : null
    : missedAfterWhisper
      ? BUDDY_MISS_BARK
      : null;
  const ghostWanted = ghostLine !== null;
  useEffect(() => {
    setGhostAnim(previous => {
      if (ghostWanted) {
        return previous && !previous.leaving
          ? previous
          : { since: clockRef.current, leaving: false };
      }
      return previous && !previous.leaving
        ? { since: clockRef.current, leaving: true }
        : previous;
    });
  }, [ghostWanted]);
  let enter = 1;
  let ghostShown = ghostWanted;
  if (ghostAnim && !reduced) {
    const progress = ghostEnter(clock - ghostAnim.since);
    if (ghostAnim.leaving) {
      enter = 1 - progress;
      ghostShown = progress < 1;
    } else {
      enter = progress;
    }
  }

  const { character } = state.setup;
  const scene = SCENE_OF[character.role];
  const stands = STANDS[scene];
  const thrower = state.exchange?.micDrop === true ? state.exchange.by : null;
  const burstShown =
    thrower !== null &&
    !state.outcome?.offline &&
    (state.phase === 'defend' || state.phase === 'resolve');
  const throwing =
    burstShown &&
    state.phase === 'defend' &&
    step?.kind === 'line' &&
    step.speaker === thrower;
  const landed =
    burstShown &&
    state.phase === 'resolve' &&
    state.outcome !== null &&
    state.outcome.winner === thrower;
  const popped = burstShown && state.phase === 'resolve' && !landed;
  const pulse =
    !reduced &&
    (throwing ||
      (landed &&
        (step?.kind === 'reveal' || step?.kind === 'beat') &&
        cursor.elapsed < 900));
  const shake =
    !reduced && throwing && cursor.elapsed < 250
      ? cursor.elapsed < 125
        ? 2
        : -2
      : 0;
  const flash = !reduced && throwing && cursor.elapsed < 125;
  const steady = viewFor(stands);
  const view = { x: steady.x + shake, y: steady.y };
  const standX: Record<Side, number> = {
    player: stands.left - view.x,
    opponent: stands.right - view.x,
  };
  const poses = posesFor(state, step);
  const bubble = ghostShown && ghostLine && enter >= 1;
  const playerSheet = PLAYER_SHEETS[state.setup.role][look];
  const shown =
    state.phase === 'resolve' && step?.kind === 'line' ? shownBefore : state;
  const model: FrameModel = { scene, view };
  const micDropBy = (side: Side) =>
    state.exchange?.micDrop === true && state.exchange.by === side;
  const band = (
    <>
      {burstShown && (
        <Burst
          x={Math.round(
            (standX.player + standX.opponent + LAYOUT.cell.width) / 2 - 48,
          )}
          y={LAYOUT.feet - LAYOUT.cell.height + 8}
          cell={popped ? 2 : 0}
          pulse={pulse}
        />
      )}
      {flash && <div aria-hidden className="absolute inset-0 bg-white/60" />}
      <Character
        sheet={playerSheet}
        pose={poses.player}
        typing={!typingDone}
        micDrop={micDropBy('player')}
        x={standX.player}
        still={reduced}
        light={AMBIENT[scene]}
      />
      <Character
        sheet={character.sheet}
        pose={poses.opponent}
        typing={!typingDone}
        micDrop={micDropBy('opponent')}
        facing="left"
        x={standX.opponent}
        still={reduced}
        light={AMBIENT[scene]}
      />
    </>
  );

  const typedLength =
    step?.kind === 'line'
      ? typingDone
        ? step.text.length
        : typedChars(cursor.elapsed, step.text)
      : 0;

  const asking =
    state.phase === 'defend' &&
    state.exchange !== null &&
    (step?.kind === 'line' || step?.kind === 'menu');

  const menu = (() => {
    if (step?.kind !== 'menu' && !asking) return null;
    if (state.phase === 'attack') {
      const { closer } = state;
      return (
        <>
          {state.hand.map(id => (
            <PickerItem
              key={id}
              id={id}
              onSelect={() => act({ type: 'throw', phrase: id })}
            >
              {pairById(id).phrase}
            </PickerItem>
          ))}
          {closer && (
            <PickerItem
              id={closer}
              variant="accent"
              onSelect={() => act({ type: 'throw', phrase: closer })}
            >
              {pairById(closer).phrase}
            </PickerItem>
          )}
        </>
      );
    }
    if (state.phase === 'defend') {
      const answer = state.exchange?.answer;
      return state.menu.map(id => (
        <PickerItem
          key={id}
          id={id}
          ruledOut={id !== answer ? buddyRuledOut(whisper) : 0}
          onSelect={() => act({ type: 'counter', phrase: id })}
        >
          {pairById(id).counter}
        </PickerItem>
      ));
    }
    return null;
  })();

  const announce = useMemo(() => {
    if (!step) return '';
    if (step.kind === 'line') {
      const who = step.speaker === 'player' ? 'You' : character.name;
      return `${who}: ${step.text}`;
    }
    if (step.kind === 'reveal') return `The reply was: ${step.text}`;
    if (step.kind === 'menu') return showsHint(state) ? HINT : prompt(state);
    if (step.kind === 'wait') {
      const result =
        state.winner === 'player'
          ? 'You won'
          : state.boss
            ? 'You lost. The Stakeholder took it offline'
            : 'You lost';
      return `${result}. ${barsLabel(state, 'player')}. Press Enter to continue.`;
    }
    return barsLabel(state, 'player');
  }, [step, state, character.name]);
  const say = useAnnounce();
  useEffect(() => {
    if (announce && !paused) say(announce);
  }, [announce, paused, say]);

  const silenceWidth =
    state.phase === 'defend' && state.silence && step?.kind === 'menu'
      ? Math.min(100, (state.silence.elapsed / state.silence.limit) * 100)
      : null;
  const timing = silenceWidth !== null && state.silence ? state.silence : null;

  const roomRef = useRef<HTMLDivElement>(null);
  const heightRef = useRef<HTMLSpanElement>(null);
  const [room, setRoom] = useState<{
    need: number;
    fixed: number;
  } | null>(null);
  useEffect(() => {
    const el = roomRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() =>
      setRoom({
        need: el.offsetHeight,
        fixed: heightRef.current?.offsetHeight ?? 0,
      }),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const growing = !reduced && room !== null && room.need > room.fixed + 1;
  const [tallest, setTallest] = useState(TALL_WINDOW);
  if (room && room.need > tallest) setTallest(room.need);

  const legend = demo ? (
    <Legend keys={[['Any key', 'menu']]} touch="Tap for the menu" />
  ) : step?.kind === 'menu' ? (
    <Legend
      keys={[
        ['↑↓', 'choose'],
        ['Enter', 'confirm'],
      ]}
      touch="Tap a line"
    />
  ) : step?.kind === 'line' ||
    step?.kind === 'reveal' ||
    step?.kind === 'wait' ? (
    <Legend keys={[['Enter', 'continue']]} touch="Tap to continue" />
  ) : null;

  const won = state.winner === 'player';
  const flawless = isFlawless(state) && state.setup.buddy !== true;
  const call: Call = !won
    ? state.boss
      ? 'offline'
      : 'lose'
    : flawless
      ? 'flawless'
      : 'win';
  const verdict = inTurn(
    VERDICTS[call === 'offline' ? 'lose' : call],
    state.setup.encounter,
  );
  const { exchangesWon, exchangesLost, micDrops } = state.stats;
  const learned = state.collected.length - state.setup.collected.length;

  const blow = state.phase === 'end' && step?.kind === 'beat' && !demo;
  const [released, setReleased] = useState(false);
  const holding = blow && !reduced && !released;
  useEffect(() => {
    if (!holding) return;
    const timer = setTimeout(() => setReleased(true), HOLD_MS);
    return () => clearTimeout(timer);
  }, [holding]);
  const called =
    state.phase === 'end' &&
    !demo &&
    (step?.kind !== 'beat' || released || reduced);

  useMusic(
    demo || state.phase === 'end'
      ? undefined
      : duelCue({
          scene,
          boss: state.boss,
          exchangesWon: state.stats.exchangesWon,
        }),
  );
  useEffect(() => {
    if (!demo) setMomentum(state.momentum.player);
  }, [demo, state.momentum.player]);
  useEffect(() => {
    if (demo) return;
    setMusicPaused(paused);
    return () => setMusicPaused(false);
  }, [demo, paused]);
  useEffect(() => {
    if (!blow) return;
    cut();
    effect('hit');
  }, [blow]);
  useEffect(() => {
    if (!called) return;
    if (getSettings().music) music(won ? 'win' : 'lose');
    else effect(won ? 'win' : 'lose');
  }, [called, won]);
  const flinching =
    !demo &&
    state.phase === 'resolve' &&
    state.outcome !== null &&
    (step?.kind === 'reveal' || step?.kind === 'beat');
  const fastCounter =
    state.outcome?.fast === true &&
    state.outcome.winner === 'player' &&
    state.exchange?.by === 'opponent' &&
    state.setup.slot.silence !== null;
  useEffect(() => {
    if (!flinching) return;
    effect('hit');
    if (fastCounter) effect('fast');
  }, [flinching, fastCounter, state.exchanges]);
  const micDropSaid =
    !demo && burstShown && step?.kind === 'line' && step.speaker === thrower;
  useEffect(() => {
    if (micDropSaid) effect('micDrop');
  }, [micDropSaid, state.exchanges]);
  const opponentVoice: BlipVoice =
    character.role === 'boss' ? 'boss' : character.role;
  const voice: BlipVoice | null =
    step?.kind === 'line'
      ? step.speaker === 'player'
        ? state.setup.role
        : opponentVoice
      : null;
  const lineFeedback = useMemo(
    () => (voice ? voiced(voice) : feedback),
    [voice],
  );
  const typed = (sizing: boolean) =>
    step?.kind === 'line' ? (
      <FeedbackProvider play={lineFeedback}>
        <Typewriter typed={typedLength} sound={!demo && !sizing}>
          {step.text}
        </Typewriter>
      </FeedbackProvider>
    ) : null;
  const ghostSpeaks = !demo && Boolean(bubble);
  useEffect(() => {
    if (ghostSpeaks && ghostLine) speak('ghost', ghostLine);
  }, [ghostSpeaks, ghostLine]);

  const promptLine =
    state.phase === 'attack' ? prompt(state) : showsHint(state) ? HINT : null;
  const contents = (sizing: boolean) => (
    <>
      {step?.kind === 'line' && !asking && (
        <Line variant={step.speaker === 'player' ? 'primary' : 'secondary'}>
          {typed(sizing)}
        </Line>
      )}
      {step?.kind === 'reveal' && (
        <>
          <Line past>{counterText(state.outcome?.picked ?? null)}</Line>
          <Text className="tall:mt-[calc(var(--px)*5)]">
            The reply: {step.text}
          </Text>
        </>
      )}
      {(step?.kind === 'menu' || asking) && (
        <>
          {asking && state.exchange && (
            <Line
              variant="secondary"
              style={{
                paddingRight: `calc(${px(TIMER_SIZE.width, FLOOR)} + ${px(4)})`,
              }}
            >
              {step?.kind === 'line'
                ? typed(sizing)
                : phraseText(state.exchange.phrase)}
            </Line>
          )}
          <div
            className={cn(
              'flex min-h-0 flex-col',
              !promptLine &&
                'mt-[calc(var(--px)*2)] tall:mt-[calc(var(--px)*12+8px)]',
              step?.kind !== 'menu'
                ? 'invisible'
                : growing &&
                    !sizing &&
                    'animate-bui-appear [animation-delay:200ms]',
            )}
          >
            {promptLine && (
              <Text className="my-[calc(var(--px)*4)] tall:mt-[calc(var(--px)*8+8px)] tall:mb-[calc(var(--px)*10)]">
                {promptLine}
              </Text>
            )}
            <Picker
              label={state.phase === 'attack' ? 'Your phrases' : 'Counters'}
              active={!sizing && step?.kind === 'menu' && !paused && !demo}
              className="gap-0 tall:gap-1 [&_button]:py-[0.1em] tall:[&_button]:py-[0.25em] tall:[&_button]:leading-[1.2]"
            >
              {menu}
            </Picker>
          </div>
        </>
      )}
      {step?.kind === 'wait' && (
        <>
          <Heading
            className={
              won
                ? 'tracking-[0.1em] text-(--pb-gold) uppercase'
                : 'tracking-[0.1em] text-(--pb-stamp) uppercase'
            }
          >
            {verdict}
          </Heading>
          <Ledger className="mt-[calc(var(--px)*3)] w-[24em] tall:mt-[calc(var(--px)*6)] tall:w-full">
            <LedgerRow label="Exchanges won">
              {`${exchangesWon}/${exchangesWon + exchangesLost}`}
            </LedgerRow>
            <LedgerRow label="Mic drops">{micDrops}</LedgerRow>
            <LedgerRow label="Lines collected">
              {learned > 0 ? `+${learned}` : 'none'}
            </LedgerRow>
          </Ledger>
        </>
      )}
    </>
  );

  return (
    <Frame
      model={model}
      band={band}
      onStep={onStep}
      paused={paused || holding}
      label={`Pushback, duel against ${character.name}`}
      lift={tall ? tallLift(rows, shownScale, tallest) : 0}
      className={cn(
        called &&
          (won
            ? 'animate-bui-shake [animation-delay:160ms]'
            : 'animate-bui-thud [animation-delay:380ms]') +
            ' motion-reduce:animate-none',
        className,
      )}
    >
      <Hud
        scale={shown.scale}
        toWin={toWin(state)}
        toLose={toLose(state)}
        momentum={shown.momentum}
        momentumTotal={state.rules.momentum}
        names={{
          player: playerName(state.setup.role, look),
          opponent: character.name,
        }}
        heads={{ player: playerSheet, opponent: character.sheet }}
        crop={crop}
        still={reduced}
        className={cn(
          'transition-opacity duration-200 ease-bui-out',
          called && 'opacity-0',
        )}
      />

      {demo && <DemoLabel y={DEMO_LABEL_Y} />}

      {blow && !reduced && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 animate-bui-flash bg-(--pb-spark)"
        />
      )}

      {called && (
        <div
          className="pointer-events-none absolute -translate-x-1/2"
          style={{ left: px(STAGE.width / 2), top: px(crop + LAYOUT.call.y) }}
        >
          <RoundCall call={call} />
        </div>
      )}

      <button
        ref={rootRef}
        type="button"
        aria-label="Continue"
        tabIndex={-1}
        className="absolute inset-0 cursor-default"
        onClick={() => !paused && step?.kind !== 'menu' && confirm()}
      />

      <div
        className={cn(
          'absolute flex flex-col transition-[height] duration-200 ease-bui-out motion-reduce:transition-none',
          step?.kind !== 'menu' && 'pointer-events-none',
        )}
        style={
          tall
            ? {
                left: px(WINDOW_X),
                right: px(WINDOW_X),
                top: px(TALL_TOP),
                height: room
                  ? `max(${tallest}px, ${room.need}px)`
                  : TALL_WINDOW,
                maxHeight: `calc(100% - ${px(TALL_TOP + 3)} - var(--bui-bar))`,
              }
            : {
                left: px(WINDOW_X),
                right: px(WINDOW_X),
                bottom: px(
                  STAGE.height - (LAYOUT.panel.y + LAYOUT.panel.height),
                ),
                height: room
                  ? `max(${px(WINDOW_HEIGHT)}, ${room.need}px)`
                  : px(WINDOW_HEIGHT),
                maxHeight: px(
                  STAGE.height - LAYOUT.panel.x - crop - LAYOUT.hud,
                ),
              }
        }
      >
        <Window className="min-h-0 w-full flex-1">
          {timing && (
            <Timer
              duration={timing.limit}
              remaining={timing.limit - timing.elapsed}
              paused={paused}
              sound={!demo}
              aria-label={`Silence, ${Math.ceil(Math.max(0, timing.limit - timing.elapsed) / 1000)} seconds left`}
              className="absolute"
              style={{ top: px(2), right: 'calc(var(--px) * 3 + 4px)' }}
            />
          )}
          {contents(false)}
          {legend}
        </Window>
        <div
          ref={roomRef}
          aria-hidden
          className="invisible absolute inset-x-0 bottom-0 flex flex-col"
        >
          <span
            ref={heightRef}
            className="absolute"
            style={{ height: px(WINDOW_HEIGHT) }}
          />
          <Window className="w-full">
            {contents(true)}
            {legend}
          </Window>
        </div>
        {ghostShown && (
          <span
            className="pointer-events-none absolute"
            style={{
              right: px(
                GHOST.corner.right -
                  (LAYOUT.cell.width - GHOST.figure.left - GHOST.figure.width),
              ),
              bottom: `calc(100% - ${px(GHOST.corner.overlap)})`,
            }}
          >
            <Ghost step={whisper} enter={enter} still={reduced} facing="left" />
          </span>
        )}
        {bubble && (
          <SpeechBubble
            side="bottom"
            offset={
              GHOST.corner.right + GHOST.figure.width / 2 - GHOST.bubble.right
            }
            className="pointer-events-none absolute max-w-[55%] text-balance"
            style={{
              right: px(GHOST.bubble.right),
              bottom: `calc(100% - ${px(GHOST.corner.overlap)} + ${px(LAYOUT.cell.height - GHOST.figure.top + GHOST.bubble.gap + TAIL_REACH)})`,
            }}
          >
            {ghostLine}
          </SpeechBubble>
        )}
      </div>

      <Controls
        escape={
          demo || paused
            ? undefined
            : {
                kind: 'pause',
                onPress: () => {
                  effect('confirm');
                  track(duelPaused(stateRef.current));
                  setPause('menu');
                },
              }
        }
        centreAt={crop + LAYOUT.names.y - 1}
        speaker="none"
      />

      {pause === 'leave' && (
        <Confirm
          title="Leave the duel?"
          confirm="Leave"
          onCancel={() => setPause('menu')}
          onConfirm={() => {
            track(duelLeft(stateRef.current));
            onBack();
          }}
        >
          Back to the roster. The duel counts as neither a win nor a loss.
        </Confirm>
      )}
      {pause === 'menu' && (
        <div className={styles.pause()}>
          <Window className="w-[60%]">
            <Text className="mb-[calc(var(--px)*3)] text-center">Paused</Text>
            <Picker label="Pause">
              <PickerItem id="resume" onSelect={() => setPause('off')}>
                Resume
              </PickerItem>
              <PickerSetting
                id="sound"
                value={sound.music || sound.effects ? 'On' : 'Off'}
                values={['Off', 'On']}
                onSelect={toggleSound}
                onStep={toggleSound}
              >
                Sound
              </PickerSetting>
              <PickerItem id="back" onSelect={() => setPause('leave')}>
                Back to the roster
              </PickerItem>
            </Picker>
            <Legend keys={[['Esc', 'resume']]} touch="Tap Resume" />
          </Window>
        </div>
      )}
    </Frame>
  );
};
