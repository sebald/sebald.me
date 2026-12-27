import ROOM_FACTORS from '../assets/scenes/rooms.json';
import type { SceneId } from './characters';
import {
  type DuelState,
  type Exchange,
  type Outcome,
  type Side,
  toLose,
  toWin,
} from './duel';
import {
  BOSS_LOSE_BARKS,
  BOSS_WIN_BARKS,
  FALLBACK,
  OFFLINE,
  PLAYER_BARKS,
  type BossPairId,
  type PairId,
  bossPairById,
  inTurn,
  isBossPairId,
  pairById,
  fumbleText,
  isFumbleId,
} from './lines';
import { FRAME_MS, type Pose } from './sprites';
import { LAYOUT, STAGE } from './stage-size';

export { LAYOUT, STAGE };

export const SCENE = { width: 480, height: 270, feet: 230 } as const;

export interface Ambient {
  colour: string;
  amount: number;
}

/**
 * The rooms whose light the duellists take. The sheets are drawn in
 * daylight, which fits every room but the corner office at night, where
 * they would be the brightest things on screen: there they take a little
 * of the night in its windows. The other rooms show them as drawn.
 */
export const AMBIENT: Partial<Record<SceneId, Ambient>> = {
  office: { colour: '#101e39', amount: 0.15 },
};

/**
 * Where a scene's room sits inside its render: the room was drawn too
 * large for the cast, so the loop scripts shrink it by its factor in
 * `rooms.json` about the floor line and pad the rest by repeating its edge
 * rows and columns (`shrink.mjs`, the same rounding). A screen that shows the whole room
 * fits this box, not the render.
 */
export const roomBox = (scene: SceneId) => {
  const factor = ROOM_FACTORS[scene];
  const width = Math.round(SCENE.width * factor);
  const height = Math.round(SCENE.height * factor);
  return {
    x: Math.round((SCENE.width - width) / 2),
    y: SCENE.feet - Math.round(SCENE.feet * factor),
    width,
    height,
  };
};

export const viewFor = (stands: {
  left: number;
  right: number;
  feet?: number;
  view?: number;
}) => {
  const centre = (stands.left + stands.right) / 2 + LAYOUT.cell.width / 2;
  const x = stands.view ?? Math.round(centre - STAGE.width / 2);
  return {
    x: Math.max(0, Math.min(SCENE.width - STAGE.width, x)),
    y: (stands.feet ?? SCENE.feet) - LAYOUT.feet,
  };
};

export interface Beam {
  x: number;
  y: number;
  width: number;
  height: number;
  step: number;
  steps: number;
  spark: number;
  notches: number[];
}

/**
 * The shared scale as a beam clash across the top, from face to face: the player's
 * beam in gold from the left, the opponent's in ember from the right,
 * meeting at the spark. Winning an exchange pushes the spark a step
 * toward the other end; the player wins at the right end (`toWin` steps
 * from the start), the opponent at the left (`toLose`). Against the
 * Stakeholder the start is off centre, since the player has further to
 * push.
 */
export const scaleBeam = (options: {
  scale: number;
  toWin: number;
  toLose: number;
  /** The faces' size at its ends */
  heads?: number;
  /** The width from face to face, both included; the stage's by default */
  across?: number;
}): Beam => {
  const { across = STAGE.width } = options;
  const { y, height } = LAYOUT.beam;
  const { x: inset, gap } = LAYOUT.heads;
  const size = options.heads ?? LAYOUT.heads.size;
  const steps = options.toWin + options.toLose;
  const room = across - 2 * (inset + size + gap);
  const step = Math.floor(room / steps);
  const width = steps * step;
  const x = Math.round(across / 2 - width / 2);
  const at = Math.max(0, Math.min(steps, options.toLose + options.scale));
  return {
    x,
    y,
    width,
    height,
    step,
    steps,
    spark: x + at * step,
    notches: Array.from(
      { length: steps - 1 },
      (_, i) => x + (i + 1) * step - 1,
    ),
  };
};

export const TYPING_SPEED = 25;

/**
 * Pacing, in ms. Engines default a typewriter to 20 to 50 characters a
 * second; people read 200 to 250 words a minute, about 20 characters a
 * second, and the rule of thumb for text that goes away by itself is to
 * leave it long enough to be read twice. So a line types at 25 and then
 * holds for a second reading at 20 before the script moves on, and the
 * poses of a resolved exchange hold long enough to be seen.
 */
export const PACE = {
  holdBase: 600,
  holdPerChar: 50,
  holdMax: 3200,
  holdBeforeMenu: 700,
  /** Their answer comes right after the question */
  holdBeforeAnswer: 300,
  /** Between the lines of a longer talk, and around the one it is all for */
  holdBeforeTurn: 800,
  holdAroundPunch: 1700,
  /** The run's first scene, 7 s in all: its lines are read as they type */
  holdBeforeDuel: 1400,
  resolveBeat: 1500,
  /**
   * In the arena the attack comes after the line: a short breath between
   * them, and another before the next line. The line stays up through the
   * attack, so its reading time and the attack run at once
   */
  beforeStrike: 350,
  afterStrike: 250,
  endBeat: 800,
} as const;

/**
 * A hit flickers: after the flash, the figure blinks in and out every
 * frame for this long, the way old arcade games marked a landed hit
 */
export const FLINCH_FLICKER_MS = 1000;

export const typedChars = (
  elapsed: number,
  text: string,
  speed = TYPING_SPEED,
): number =>
  Math.min(text.length, Math.max(0, Math.floor((elapsed / 1000) * speed)));

export const typingDuration = (text: string, speed = TYPING_SPEED): number =>
  Math.ceil((text.length / speed) * 1000);

/** All a text takes to read; what somebody says in passing is held shorter */
export const readingTime = (text: string): number =>
  PACE.holdBase + text.length * PACE.holdPerChar;

export const holdFor = (text: string, hold?: number): number =>
  hold ?? Math.min(PACE.holdMax, readingTime(text));

export const bob = (elapsed: number, period = 600): number =>
  Math.floor(elapsed / (period / 2)) % 2 === 0 ? 0 : -1;

/**
 * Breathing: the standard two-frame idle, the feet planted and the upper
 * body one pixel lower on the exhale, each frame held about half a
 * second. The cut is at the hip, `BREATH.hip` of the figure's height
 * from its feet; the shifted upper part overdraws the seam row. A whole
 * sprite moved up and down reads as hopping, which is why this is not
 * `bob`. The same cut at other rhythms is the taunt's chuckle (the
 * shoulders shaking) and the slow sob of the lose pose.
 */
export const BREATH = {
  period: 1000,
  hip: 0.5,
  chuckle: 400,
  sob: 1600,
} as const;

const breathPeriod = (pose: Pose): number | null => {
  switch (pose) {
    case 'idle':
    case 'talk':
    case 'win':
      return BREATH.period;
    case 'taunt':
      return BREATH.chuckle;
    case 'lose':
      return BREATH.sob;
    case 'flinch':
      return null;
  }
};

export const breathFrame = (pose: Pose, elapsed: number): 0 | 1 => {
  const period = breathPeriod(pose);
  return period !== null && bob(elapsed, period) !== 0 ? 1 : 0;
};

export const poseOffset = (
  pose: Pose,
  elapsed: number,
  towards: 1 | -1,
  micDrop = false,
): { dx: number; dy: number; lighter: boolean; hidden: boolean } => {
  switch (pose) {
    case 'idle':
    case 'talk':
      // Breathing is `breathFrame`: the feet stay put
      return { dx: 0, dy: 0, lighter: false, hidden: false };
    case 'taunt': {
      const frames = Math.min(2, Math.floor(elapsed / FRAME_MS) + 1);
      const step = micDrop ? 4 : 2;
      return {
        dx: towards * Math.round((step * frames) / 2),
        dy: 0,
        lighter: false,
        hidden: false,
      };
    }
    case 'flinch': {
      const frame = Math.floor(elapsed / FRAME_MS);
      return {
        dx: -towards * 2,
        dy: 0,
        lighter: frame === 0,
        hidden: frame > 0 && elapsed < FLINCH_FLICKER_MS && frame % 2 === 1,
      };
    }
    case 'win':
      return { dx: 0, dy: 0, lighter: false, hidden: false };
    case 'lose':
      return { dx: 0, dy: 0, lighter: false, hidden: false };
  }
};

export type Step =
  | {
      kind: 'line';
      speaker: Side;
      text: string;
      hold?: number;
      /** Said before the duel, in another room: what they want, and what it takes */
      before?: 'asks' | 'waits';
    }
  /** The player walks in on the other one */
  | { kind: 'enter' }
  /** Stays until the player goes on; only the demo goes on by itself, after `ms` */
  | { kind: 'reveal'; phrase: string; text: string; ms: number }
  /** `line`: what was said last, still on screen */
  | { kind: 'beat'; ms: number; line?: { speaker: Side; text: string } }
  | {
      kind: 'strike';
      by: Side;
      /** The finishing move, not the everyday one */
      epic: boolean;
      /** Hurried, so an exchange stays about its lines */
      short: boolean;
      /** The line it belongs to, still on screen, and the least it stays */
      speaker: Side;
      text: string;
      ms: number;
    }
  | { kind: 'menu' }
  | { kind: 'wait' };

export const counterText = (picked: Outcome['picked']): string =>
  picked === null
    ? ''
    : picked === 'fallback'
      ? FALLBACK
      : isFumbleId(picked)
        ? fumbleText(picked)
        : pairById(picked).counter;

export const phraseText = (id: PairId | BossPairId): string =>
  isBossPairId(id) ? bossPairById(id).phrase : pairById(id).phrase;

const lastWordOf = ({
  boss,
  winner,
  setup,
  lastMissPool,
}: DuelState): string | undefined => {
  const beaten = winner === 'player';
  if (!boss) return setup.character.lastWord?.[beaten ? 'beaten' : 'won'];
  return beaten
    ? BOSS_LOSE_BARKS[setup.role]
    : inTurn(BOSS_WIN_BARKS[lastMissPool ?? setup.role], setup.encounter);
};

/** What the phrase thrown was answered with, and by whom */
const replyOf = (exchange: Exchange, outcome: Outcome) => ({
  speaker: (exchange.by === 'player' ? 'opponent' : 'player') as Side,
  text: outcome.offline ? OFFLINE : counterText(outcome.picked),
});

/** The player had no answer, so the right one is shown */
const missed = (exchange: Exchange, outcome: Outcome) =>
  exchange.by === 'opponent' && outcome.winner === 'opponent';

/**
 * What a phase shows, step by step. `arena`: the duel is fought out in
 * the arena, so an exchange's last line is followed by its winner's attack
 */
export const scriptFor = (state: DuelState, arena = false): Step[] => {
  const { exchange, outcome } = state;
  switch (state.phase) {
    case 'intro': {
      const { opening, character, encounter } = state.setup;
      if (!opening)
        return (
          character.intros ? [inTurn(character.intros, encounter)] : []
        ).map(text => ({ kind: 'line', speaker: 'opponent', text }));
      // Without the arena nothing is typed (reduced motion): the usual time
      const held = (hold?: number) =>
        arena && hold !== undefined ? { hold } : {};
      const turns = opening.turns.map(({ by, text, hold }): Step => ({
        kind: 'line',
        speaker: by,
        text,
        ...held(hold),
      }));
      if (opening.again) return turns;
      const [wish, everybody] = opening.want?.lines ?? [];
      return [
        ...(wish && everybody
          ? ([
              {
                kind: 'line',
                speaker: 'player',
                text: wish,
                before: 'asks',
                ...held(PACE.holdBeforeDuel),
              },
              {
                kind: 'line',
                speaker: 'player',
                text: everybody,
                before: 'waits',
                ...held(PACE.holdBeforeDuel),
              },
            ] satisfies Step[])
          : []),
        ...(arena ? [{ kind: 'enter' } as const] : []),
        ...turns,
      ];
    }
    case 'defend':
      return exchange
        ? [
            {
              kind: 'line',
              speaker: 'opponent',
              text: phraseText(exchange.phrase),
              hold: PACE.holdBeforeMenu,
            },
            { kind: 'menu' },
          ]
        : [{ kind: 'menu' }];
    case 'attack':
      return [{ kind: 'menu' }];
    case 'resolve': {
      if (!exchange || !outcome) return [{ kind: 'beat', ms: PACE.endBeat }];
      const steps: Step[] = [];
      if (exchange.by === 'player') {
        steps.push({
          kind: 'line',
          speaker: 'player',
          text: phraseText(exchange.phrase),
        });
      }
      steps.push({ kind: 'line', ...replyOf(exchange, outcome) });
      const line = steps.at(-1);
      // The Stakeholder's excuse holds off every blow but the deciding one
      const strikes =
        arena &&
        (!outcome.offline || state.winner !== null) &&
        line?.kind === 'line';
      const playerMissed = missed(exchange, outcome);
      // The call answers the fall, so nothing waits in between: the line
      // stays up under it
      const calledNext = state.winner !== null && !playerMissed;
      if (strikes) {
        line.hold = PACE.beforeStrike;
        steps.push({
          kind: 'strike',
          by: outcome.winner,
          // The last duel ends on a finishing move, whoever wins it and
          // with whatever line
          epic:
            (exchange.micDrop && exchange.by === outcome.winner) ||
            (state.boss && state.winner !== null),
          short: !exchange.micDrop && state.winner === null,
          speaker: line.speaker,
          text: line.text,
          ms: calledNext
            ? 0
            : Math.max(0, holdFor(line.text) - PACE.beforeStrike),
        });
        if (calledNext) return steps;
      }
      if (playerMissed) {
        const phrase = phraseText(exchange.phrase);
        const text = counterText(exchange.answer);
        steps.push({
          kind: 'reveal',
          phrase,
          text,
          ms: readingTime(`${phrase} ${text}`),
        });
      }
      steps.push({
        kind: 'beat',
        ms: strikes ? PACE.afterStrike : PACE.resolveBeat,
        ...(calledNext && { line: replyOf(exchange, outcome) }),
      });
      return steps;
    }
    case 'end': {
      const won = state.winner === 'player';
      const line =
        exchange && outcome && !missed(exchange, outcome)
          ? replyOf(exchange, outcome)
          : undefined;
      const steps: Step[] = [
        { kind: 'beat', ms: PACE.endBeat, ...(line && { line }) },
      ];
      const lastWord = lastWordOf(state);
      if (lastWord)
        steps.push({ kind: 'line', speaker: 'opponent', text: lastWord });
      steps.push({
        kind: 'line',
        speaker: 'player',
        text: inTurn(
          PLAYER_BARKS[state.setup.role][won ? 'win' : 'lose'],
          state.setup.encounter,
        ),
      });
      steps.push({ kind: 'wait' });
      return steps;
    }
  }
};

export const posesFor = (
  state: DuelState,
  step: Step | undefined,
): Record<Side, Pose> => {
  const idle: Record<Side, Pose> = { player: 'idle', opponent: 'idle' };
  if (!step) return idle;
  // The end holds the win and the lose through its last lines: the loser
  // is down before the stamp lands on the first of them
  if (state.phase === 'end' && state.winner) {
    return {
      player: state.winner === 'player' ? 'win' : 'lose',
      opponent: state.winner === 'opponent' ? 'win' : 'lose',
    };
  }
  if (step.kind === 'line') {
    const talk = { ...idle, [step.speaker]: 'talk' as Pose };
    if (
      state.exchange?.micDrop &&
      state.exchange.by === step.speaker &&
      (state.phase === 'defend' || state.phase === 'resolve')
    ) {
      return { ...idle, [step.speaker]: 'taunt' };
    }
    return talk;
  }
  if (state.phase === 'resolve' && state.outcome) {
    if (step.kind === 'reveal' || step.kind === 'beat') {
      const { winner } = state.outcome;
      return {
        player: winner === 'player' ? 'taunt' : 'flinch',
        opponent: winner === 'opponent' ? 'taunt' : 'flinch',
      };
    }
  }
  return idle;
};

export const barsLabel = (state: DuelState, side: Side): string => {
  const { scale } = state;
  const lead =
    scale === 0
      ? 'Even'
      : scale > 0
        ? `You lead, ${scale} of ${toWin(state)}`
        : `They lead, ${-scale} of ${toLose(state)}`;
  const momentum =
    state.momentum[side] >= state.rules.momentum
      ? 'momentum full'
      : `momentum ${state.momentum[side]} of ${state.rules.momentum}`;
  return `${lead}, ${momentum}`;
};
