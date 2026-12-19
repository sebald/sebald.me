import ROOM_FACTORS from '../assets/scenes/rooms.json';
import type { SceneId } from './characters';
import { type DuelState, type Side, toLose, toWin } from './duel';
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
} from './lines';
import { FRAME_MS, type Pose } from './sprites';

export const STAGE = { width: 320, height: 214 } as const;

export const SCENE = { width: 480, height: 270, feet: 230 } as const;

export interface Ambient {
  colour: string;
  amount: number;
}

export const AMBIENT: Partial<Record<SceneId, Ambient>> = {
  office: { colour: '#101e39', amount: 0.15 },
};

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

export const TITLE_VIEW = (() => {
  const box = roomBox('office');
  return {
    x: box.x + Math.floor((box.width - STAGE.width) / 2),
    y: box.y,
    rows: Math.min(box.height, STAGE.height),
  };
})();

export const LAYOUT = {
  band: 134,
  feet: 128,
  cell: { width: 72, height: 112 },
  panel: { x: 3, y: 136, width: 314, height: 76 },
  panelPad: 6,
  beam: { y: 4, height: 5 },
  heads: { x: 6, y: 5, scale: 2 / 3, size: 16, gap: 4 },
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

export const scaleBeam = (options: {
  scale: number;
  toWin: number;
  toLose: number;
}): Beam => {
  const { y, height } = LAYOUT.beam;
  const { x: inset, size, gap } = LAYOUT.heads;
  const steps = options.toWin + options.toLose;
  const room = STAGE.width - 2 * (inset + size + gap);
  const step = Math.floor(room / steps);
  const width = steps * step;
  const x = Math.round(STAGE.width / 2 - width / 2);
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

export const PACE = {
  holdBase: 600,
  holdPerChar: 50,
  holdMax: 3200,
  holdBeforeMenu: 700,
  resolveBeat: 1500,
  reveal: 2400,
  endBeat: 800,
} as const;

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
  | { kind: 'reveal'; text: string; ms: number }
  | { kind: 'beat'; ms: number }
  | { kind: 'menu' }
  | { kind: 'wait' };

export const counterText = (picked: PairId | 'fallback' | null): string =>
  picked === null
    ? ''
    : picked === 'fallback'
      ? FALLBACK
      : pairById(picked).counter;

export const phraseText = (id: PairId | BossPairId): string =>
  isBossPairId(id) ? bossPairById(id).phrase : pairById(id).phrase;

export const scriptFor = (state: DuelState): Step[] => {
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
      if (outcome.offline) {
        steps.push({ kind: 'line', speaker: 'opponent', text: OFFLINE });
      } else {
        const defender: Side = exchange.by === 'player' ? 'opponent' : 'player';
        steps.push({
          kind: 'line',
          speaker: defender,
          text: counterText(outcome.picked),
        });
      }
      const playerMissed =
        exchange.by === 'opponent' && outcome.winner === 'opponent';
      if (playerMissed) {
        steps.push({
          kind: 'reveal',
          text: counterText(exchange.answer),
          ms: PACE.reveal,
        });
      }
      steps.push({ kind: 'beat', ms: PACE.resolveBeat });
      return steps;
    }
    case 'end': {
      const won = state.winner === 'player';
      const steps: Step[] = [{ kind: 'beat', ms: PACE.endBeat }];
      if (state.boss) {
        steps.push({
          kind: 'line',
          speaker: 'opponent',
          text: won
            ? BOSS_LOSE_BARKS[state.setup.role]
            : inTurn(
                BOSS_WIN_BARKS[state.lastMissPool ?? state.setup.role],
                state.setup.encounter,
              ),
        });
      }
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
