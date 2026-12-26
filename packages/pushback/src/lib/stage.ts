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

/**
 * The stage is one pixel grid. 320 by 214 is what a phone held upright and
 * the screens that need no more are laid out for; a wide stage has the
 * window's shape (`shapeFor`). The chrome is on the same grid, so it is
 * pixel art like the room. Only the letters are smooth.
 */
export const STAGE = { width: 320, height: 214 } as const;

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

export const LAYOUT = {
  band: 134,
  feet: 128,
  cell: { width: 72, height: 112 },
  panel: { x: 3, y: 136, width: 314, height: 76 },
  panelPad: 6,
  /**
   * The shared scale across the top, from one face to the other: as many
   * whole pixels a step as fit between them, 5 px high
   */
  beam: { y: 4, height: 5 },
  /**
   * The duellists' faces in the corners, the beam's top on their
   * frame's (the spark's two pixels above it stay clear of the stage's
   * edge): the 24 px head square at two thirds, 16 px, this far in from
   * the stage's edge, the beam this far from the faces.
   *
   * Two thirds is even only where a stage pixel is a multiple of three
   * device pixels: 3x on a 1x screen (two a face pixel) or on a 2x one
   * (four). At 2.5 on a 2x screen (a window 800 to 959 wide) a face pixel
   * is 3⅓ device pixels, so its columns run 3 and 4 wide. Kept: it only
   * shows enlarged, and a 16 px crop of every head drawn at 1x would cost
   * each face its hair or chin. Like the logo at 1.25x, a
   * deliberate exception to whole-pixel art.
   */
  heads: { x: 6, y: 5, scale: 2 / 3, size: 16, gap: 4 },
  /** The arena's faces: 30 of its art pixels, so they are whole ones too */
  arenaHeads: 20,
  pips: { width: 8, height: 5, gap: 2 },
  names: { y: 12, height: 9 },
  hud: 30,
  call: { y: 4, line: 4 },
} as const;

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

export const holdFor = (text: string, hold?: number): number =>
  hold ??
  Math.min(PACE.holdMax, PACE.holdBase + text.length * PACE.holdPerChar);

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
  | { kind: 'line'; speaker: Side; text: string; hold?: number }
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
    case 'intro':
      return [
        {
          kind: 'line',
          speaker: 'opponent',
          text: inTurn(state.setup.character.intros, state.setup.encounter),
        },
      ];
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
          ms: holdFor(`${phrase} ${text}`),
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
