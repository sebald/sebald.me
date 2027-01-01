import { nesNoise, nesPulse, nesTriangle } from './synth';

/**
 * One note on one of the NES's channels, `at` seconds into its sound:
 * a pulse (its duty the timbre: 0.125 thin, 0.5 hollow), the triangle
 * (soft, the bass), or noise (`rate` its pitch, `metal` the short,
 * ringing mode)
 */
export type ChipNote =
  | {
      channel: 'pulse';
      at: number;
      duty: 0.125 | 0.25 | 0.5;
      midi: number;
      seconds: number;
      volume: number;
      slideTo?: number;
      vibrato?: number;
    }
  | {
      channel: 'triangle';
      at: number;
      midi: number;
      seconds: number;
      volume: number;
      slideTo?: number;
    }
  | {
      channel: 'noise';
      at: number;
      seconds: number;
      volume: number;
      rate: number;
      metal?: boolean;
    };

/** How far the music dips under a sound (0 to 1) and for how long */
export interface Duck {
  depth: number;
  ms: number;
}

/** A sound as data: chip notes, made in code, no audio file */
export interface Effect {
  notes: readonly ChipNote[];
  duck?: Duck;
}

/**
 * A speaker's blip while their text types on: chip notes played for each
 * letter, every pitched one raised by the letter's step of `lilt`, so a
 * line has a tune and the same word always sounds the same
 */
export interface Voice {
  notes: readonly ChipNote[];
  lilt?: readonly number[];
}

/** Six steps, the same for every voice that brings no lilt of its own */
export const LILT = [0, 2, 4, 0, -1, 3] as const;

const play = (note: ChipNote, out: AudioNode, time: number) => {
  const at = time + note.at;
  switch (note.channel) {
    case 'pulse':
      return nesPulse(
        out,
        at,
        note.duty,
        note.midi,
        note.seconds,
        note.volume,
        { slideTo: note.slideTo, vibrato: note.vibrato },
      );
    case 'triangle':
      return nesTriangle(
        out,
        at,
        note.midi,
        note.seconds,
        note.volume,
        note.slideTo,
      );
    case 'noise':
      return nesNoise(
        out,
        at,
        note.seconds,
        note.volume,
        note.rate,
        note.metal ?? false,
      );
  }
};

export const playEffect = (
  effect: Effect,
  out: AudioNode,
  time: number,
): AudioScheduledSourceNode | null => {
  let last: { source: AudioScheduledSourceNode; end: number } | null = null;
  for (const note of effect.notes) {
    const played = play(note, out, time);
    if (!last || played.end >= last.end) last = played;
  }
  return last?.source ?? null;
};

/** The step of `lilt` a letter takes: by its code, so it never changes */
export const liltOf = (letter: string, lilt: readonly number[] = LILT) =>
  lilt[letter.toLowerCase().charCodeAt(0) % lilt.length]!;

export const playVoice = (
  voice: Voice,
  letter: string,
  out: AudioNode,
  time: number,
) => {
  const step = liltOf(letter, voice.lilt);
  for (const note of voice.notes)
    play(
      note.channel === 'noise' ? note : { ...note, midi: note.midi + step },
      out,
      time,
    );
};
