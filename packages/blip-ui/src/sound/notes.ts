const PITCH: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

export const midiOf = (name: string): number => {
  const match = /^([A-G])(#|b)?(-?\d)$/.exec(name);
  if (!match) throw new Error(`Not a note: ${name}`);
  const accidental = match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0;
  return 12 * (Number(match[3]) + 1) + PITCH[match[1]!]! + accidental;
};

export const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

const QUALITY: Record<string, readonly number[]> = {
  '': [0, 4, 7],
  m: [0, 3, 7],
  '7': [0, 4, 7, 10],
  m7: [0, 3, 7, 10],
  maj7: [0, 4, 7, 11],
};

export interface Chord {
  root: number;
  intervals: readonly number[];
}

export const chordOf = (name: string): Chord => {
  const match = /^([A-G])(#|b)?(.*)$/.exec(name);
  const intervals = match && QUALITY[match[3]!];
  if (!match || !intervals) throw new Error(`Not a chord: ${name}`);
  const accidental = match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0;
  return { root: (PITCH[match[1]!]! + accidental + 12) % 12, intervals };
};

export const rootAt = (chord: Chord, base: number) =>
  base + ((((chord.root - base) % 12) + 12) % 12);

export const tonesOf = (chord: Chord, base: number, count: number) => {
  const root = rootAt(chord, base);
  const { intervals } = chord;
  return Array.from(
    { length: count },
    (_, i) =>
      root +
      intervals[i % intervals.length]! +
      12 * Math.floor(i / intervals.length),
  );
};

export const voicingOf = (chord: Chord, low: number) =>
  chord.intervals
    .slice(1)
    .map(interval => rootAt(chord, low) + interval)
    .map(midi => (midi >= low + 12 ? midi - 12 : midi))
    .sort((a, b) => a - b);

export const STEPS_PER_BAR = 16;

export type Note = readonly [
  step: number,
  midi: number,
  steps: number,
  velocity: number,
];

export const parseLine = (line: string, transpose = 0): Note[] => {
  const tokens = line.trim().split(/\s+/);
  const notes: Note[] = [];
  tokens.forEach((token, i) => {
    if (token === '-' || token === '.') return;
    let steps = 1;
    while (tokens[i + steps] === '-') steps++;
    notes.push([i, midiOf(token) + transpose, steps, 1]);
  });
  return notes;
};

export const lineSteps = (line: string) => line.trim().split(/\s+/).length;

export type BarChord = string | readonly [string, string];

export const chordAt = (chords: readonly BarChord[], step: number): Chord => {
  const bar = chords[Math.floor(step / STEPS_PER_BAR) % chords.length]!;
  return chordOf(
    typeof bar === 'string'
      ? bar
      : bar[step % STEPS_PER_BAR < STEPS_PER_BAR / 2 ? 0 : 1],
  );
};

export type Pattern = (chords: readonly BarChord[]) => Note[];

const perBar =
  (bar: (first: Chord, second: Chord) => Note[]): Pattern =>
  chords =>
    chords.flatMap((_, b) =>
      bar(
        chordAt(chords, b * STEPS_PER_BAR),
        chordAt(chords, b * STEPS_PER_BAR + STEPS_PER_BAR / 2),
      ).map(([step, midi, steps, velocity]): Note => [
        step + b * STEPS_PER_BAR,
        midi,
        steps,
        velocity,
      ]),
    );

const same = (a: Chord, b: Chord) =>
  a.root === b.root && a.intervals === b.intervals;

export const PATTERNS = {
  eighths: (base: number) =>
    perBar((first, second) =>
      Array.from({ length: 8 }, (_, i): Note => [
        i * 2,
        rootAt(i < 4 ? first : second, base),
        2,
        i % 2 ? 0.8 : 1,
      ]),
    ),
  pump: (base: number) =>
    perBar((first, second) =>
      Array.from({ length: 16 }, (_, i): Note => [
        i,
        rootAt(i < 8 ? first : second, base) + (i % 4 === 2 ? 12 : 0),
        1,
        i % 4 === 0 ? 1 : 0.7,
      ]),
    ),
  house: (base: number) =>
    perBar((first, second) => [
      ...[2, 6, 10, 14].map((step): Note => [
        step,
        rootAt(step < 8 ? first : second, base) + 12,
        2,
        0.95,
      ]),
      [0, rootAt(first, base), 1, 0.8],
      [8, rootAt(second, base), 1, 0.8],
    ]),
  funk: (base: number) =>
    perBar((first, second) => {
      const r = rootAt(first, base);
      const r2 = rootAt(second, base);
      return [
        [0, r, 2, 1],
        [3, r + 12, 1, 0.9],
        [6, r, 1, 0.8],
        [8, r2, 2, 1],
        [10, r2 + 10, 1, 0.7],
        [11, r2 + 12, 1, 0.9],
        [14, r2 + 7, 2, 0.85],
      ];
    }),
  walk: (base: number) =>
    perBar((first, second) => {
      const r = rootAt(first, base);
      const r2 = rootAt(second, base);
      return [
        [0, r, 2, 1],
        [4, r + 7, 2, 0.8],
        [6, r + 12, 1, 0.7],
        [8, r2, 2, 1],
        [12, r2 + 7, 2, 0.8],
        [14, r2 + 12, 1, 0.7],
      ];
    }),
  sway: (base: number) =>
    perBar((first, second) => {
      const r = rootAt(first, base);
      const r2 = rootAt(second, base);
      return [
        [0, r, 3, 1],
        [4, r, 1, 0.55],
        [6, r + 12, 1, 0.8],
        [8, r2, 3, 0.9],
        [12, r2 + 7, 1, 0.65],
        [14, r2 + 10, 2, 0.8],
      ];
    }),
  pedal: (base: number) =>
    perBar((first, second) => {
      const r = rootAt(first, base);
      const r2 = rootAt(second, base);
      return [
        [0, r, 6, 1],
        [7, r + 12, 1, 0.6],
        [8, r2, 6, 0.95],
        [15, r2 + 7, 1, 0.5],
      ];
    }),
  hold: (low: number) =>
    perBar((first, second) =>
      same(first, second)
        ? voicingOf(first, low).map((midi): Note => [0, midi, 16, 1])
        : [
            ...voicingOf(first, low).map((midi): Note => [0, midi, 8, 1]),
            ...voicingOf(second, low).map((midi): Note => [8, midi, 8, 1]),
          ],
    ),
  stabs: (low: number, steps: readonly number[]) =>
    perBar((first, second) =>
      steps.flatMap(step =>
        voicingOf(step < 8 ? first : second, low).map((midi): Note => [
          step,
          midi,
          1,
          0.8,
        ]),
      ),
    ),
  arp: (base: number, every = 1) =>
    perBar((first, second) =>
      Array.from({ length: 16 / every }, (_, i): Note => {
        const step = i * every;
        const tones = tonesOf(step < 8 ? first : second, base, 4);
        return [step, tones[i % 4]!, 1, i % 4 === 0 ? 1 : 0.75];
      }),
    ),
} as const;

export type FmVoice = 'lead' | 'pad' | 'bass' | 'epiano' | 'mellow';
export type PsgVoice = 'lead' | 'arp';
export type DacDrum = 'kick' | 'snare' | 'orch';
export type NoiseDrum = 'hat';

/** The Mega Drive's channels: six FM (the sixth plays the drum samples), three square, one noise */
export const CHIP = { fm: 6, psg: 3, noise: 1 } as const;

interface Part {
  layer: 0 | 1 | 2;
  velocity?: number;
  reverb?: number;
}

interface Tune extends Part {
  line?: string;
  transpose?: number;
  pattern?: Pattern;
  delay?: number;
}

export type Track =
  | (Tune & { chip: 'fm'; voice: FmVoice })
  | (Tune & { chip: 'psg'; voice: PsgVoice })
  /** Drums by pattern, a character per sixteenth: `x` hit, `.` rest. One at a time: the first that hits takes the step. */
  | (Part & { chip: 'dac'; drums: Partial<Record<DacDrum, string>> })
  | (Part & { chip: 'noise'; drums: Partial<Record<NoiseDrum, string>> });

export interface Piece {
  name: string;
  bpm: number;
  chords: readonly BarChord[];
  tracks: readonly Track[];
  once?: boolean;
  gain?: number;
}

export interface Event {
  track: number;
  sound: string;
  midi: number;
  steps: number;
  velocity: number;
}

export interface Schedule {
  steps: number;
  stepSeconds: number;
  byStep: Event[][];
  channels: { fm: number; psg: number; noise: number; dac: boolean };
}

export const compile = (piece: Piece): Schedule => {
  const steps = piece.chords.length * STEPS_PER_BAR;
  const byStep: Event[][] = Array.from({ length: steps }, () => []);
  const channels = { fm: 0, psg: 0, noise: 0, dac: false };
  piece.tracks.forEach((track, index) => {
    if (track.chip === 'dac' || track.chip === 'noise') {
      const patterns = Object.entries(track.drums) as [string, string][];
      for (let step = 0; step < steps; step++) {
        const hit = patterns.find(
          ([, pattern]) => pattern[step % pattern.length] !== '.',
        );
        if (hit) {
          byStep[step]!.push({
            track: index,
            sound: hit[0],
            midi: 0,
            steps: 1,
            velocity: track.velocity ?? 0.9,
          });
        }
      }
      if (track.chip === 'dac') channels.dac = true;
      else channels.noise += 1;
      return;
    }
    const notes = track.line
      ? parseLine(track.line, track.transpose)
      : (track.pattern?.(piece.chords) ?? []);
    const together = new Map<number, number>();
    for (const [step, midi, length, velocity] of notes) {
      const at = (((step + (track.delay ?? 0)) % steps) + steps) % steps;
      together.set(at, (together.get(at) ?? 0) + 1);
      byStep[at]!.push({
        track: index,
        sound: track.voice,
        midi,
        steps: length,
        velocity: velocity * (track.velocity ?? 1),
      });
    }
    channels[track.chip] += Math.max(1, ...together.values());
  });
  return { steps, stepSeconds: 60 / piece.bpm / 4, byStep, channels };
};

/** Whether a schedule fits the chip: the drum samples take the sixth FM channel */
export const fitsChip = ({ channels }: Schedule) =>
  channels.fm + (channels.dac ? 1 : 0) <= CHIP.fm &&
  channels.psg <= CHIP.psg &&
  channels.noise <= CHIP.noise;
