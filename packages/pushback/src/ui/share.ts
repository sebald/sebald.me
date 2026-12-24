import { type BitmapColours, drawBitmapText } from '@sebald/blip-ui';

import logo from '../assets/sheets/logo.png';
import { ARENA, portraitBox } from '../lib/arena/cast';
import {
  CARD,
  type CardInput,
  type CardPart,
  type CardTone,
  resultCard,
} from '../lib/result-card';
import { PLAYER_SHEETS } from '../lib/sprites';
import { ARENA_ROOMS, ARENA_SHEETS } from './arena-sheets';
import { PALETTE } from './palette';
import { loadImage } from './sheets';

export type { CardInput } from '../lib/result-card';

export const CARD_SIZE = {
  width: CARD.width * CARD.unit,
  height: CARD.height * CARD.unit,
} as const;

const TONES: Record<CardTone, BitmapColours> = {
  gold: {
    ink: PALETTE.ink,
    light: PALETTE.goldLight,
    main: PALETTE.gold,
    shade: PALETTE.goldShade,
  },
  red: {
    ink: PALETTE.ink,
    light: PALETTE.stampLight,
    main: PALETTE.stamp,
    shade: PALETTE.stampShade,
  },
  steel: {
    ink: PALETTE.ink,
    light: PALETTE.steelLight,
    main: PALETTE.steel,
    shade: PALETTE.dim,
  },
  heading: {
    ink: PALETTE.ink,
    light: PALETTE.spark,
    main: PALETTE.heading,
    shade: PALETTE.text,
  },
  muted: {
    ink: PALETTE.ink,
    light: PALETTE.text,
    main: PALETTE.muted,
    shade: PALETTE.dim,
  },
};

export interface CardImages {
  room: CanvasImageSource;
  sheet: CanvasImageSource;
  logo: CanvasImageSource;
}

export const loadCardImages = async ({
  role,
  look,
}: Pick<CardInput['run'], 'role' | 'look'>): Promise<CardImages> => {
  const [room, sheet, mark] = await Promise.all([
    loadImage(ARENA_ROOMS.office.src),
    loadImage(ARENA_SHEETS[PLAYER_SHEETS[role][look]].src),
    loadImage(logo.src),
  ]);
  return { room, sheet, logo: mark };
};

const drawRoom = (ctx: CanvasRenderingContext2D, room: CanvasImageSource) => {
  const { width, height } = CARD_SIZE;
  // Covers the card, centred, by whole pixels, so the art stays sharp
  const k = Math.ceil(Math.max(width / ARENA.width, height / ARENA.height));
  ctx.drawImage(
    room,
    Math.round((width - ARENA.width * k) / 2),
    Math.round((height - ARENA.height * k) / 2),
    ARENA.width * k,
    ARENA.height * k,
  );
  const shade = ctx.createRadialGradient(
    width / 2,
    height / 2,
    0,
    width / 2,
    height / 2,
    width * 0.75,
  );
  shade.addColorStop(0, 'rgba(11, 14, 21, 0.62)');
  shade.addColorStop(1, 'rgba(11, 14, 21, 0.8)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
};

const at = (n: number) => n * CARD.unit;

const drawPart = (
  ctx: CanvasRenderingContext2D,
  part: CardPart,
  images: CardImages,
  face: ReturnType<typeof portraitBox>,
) => {
  const u = CARD.unit;
  switch (part.kind) {
    case 'room':
      drawRoom(ctx, images.room);
      return;
    case 'panel': {
      const { x, y, width, height } = part;
      const border = (inset: number, colour: string) => {
        const left = at(x) - inset * u;
        const top = at(y) - inset * u;
        const w = at(width) + 2 * inset * u;
        const h = at(height) + 2 * inset * u;
        ctx.fillStyle = colour;
        ctx.fillRect(left, top, w, u);
        ctx.fillRect(left, top + h - u, w, u);
        ctx.fillRect(left, top, u, h);
        ctx.fillRect(left + w - u, top, u, h);
      };
      border(1, PALETTE.ink);
      border(0, PALETTE.frame);
      ctx.globalAlpha = 0.86;
      ctx.fillStyle = PALETTE.fill;
      ctx.fillRect(at(x) + u, at(y) + u, at(width) - 2 * u, at(height) - 2 * u);
      ctx.globalAlpha = 1;
      ctx.fillStyle = PALETTE.fillTop;
      ctx.fillRect(at(x) + u, at(y) + u, at(width) - 2 * u, u);
      return;
    }
    case 'face': {
      const { x, y, size } = part;
      ctx.fillStyle = PALETTE.ink;
      ctx.fillRect(
        at(x) - 3 * u,
        at(y) - 3 * u,
        at(size) + 6 * u,
        at(size) + 6 * u,
      );
      ctx.fillStyle = PALETTE.frame;
      ctx.fillRect(
        at(x) - 2 * u,
        at(y) - 2 * u,
        at(size) + 4 * u,
        at(size) + 4 * u,
      );
      ctx.fillStyle = PALETTE.frameInner;
      ctx.fillRect(at(x), at(y), at(size), at(size));
      ctx.drawImage(
        images.sheet,
        face.x,
        face.y,
        face.size,
        face.size,
        at(x),
        at(y),
        at(size),
        at(size),
      );
      return;
    }
    case 'text':
      drawBitmapText(ctx, part.text, {
        x: at(part.x),
        y: at(part.y),
        scale: part.scale,
        unit: u,
        colours: TONES[part.tone],
      });
      return;
    case 'leader':
      ctx.fillStyle = PALETTE.dim;
      for (let x = part.x; x < part.x + part.width; x += 2)
        ctx.fillRect(at(x), at(part.y), u, u);
      return;
    case 'logo':
      ctx.drawImage(images.logo, at(part.x), at(part.y));
      return;
  }
};

export const drawResultCard = (
  ctx: CanvasRenderingContext2D,
  input: CardInput,
  images: CardImages,
) => {
  const parts = resultCard(input);
  const face = portraitBox(
    PLAYER_SHEETS[input.run.role][input.run.look],
    'head',
  );
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, CARD_SIZE.width, CARD_SIZE.height);
  for (const part of parts) drawPart(ctx, part, images, face);
};

export const resultImage = async (input: CardInput): Promise<Blob> => {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_SIZE.width;
  canvas.height = CARD_SIZE.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No 2D canvas');
  drawResultCard(ctx, input, await loadCardImages(input.run));
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      blob => (blob ? resolve(blob) : reject(new Error('No PNG'))),
      'image/png',
    ),
  );
};

const fileName = ({ run }: CardInput) => `pushback-${run.role}.png`;

export const canShareImage = (): boolean => {
  if (typeof navigator === 'undefined' || !navigator.canShare) return false;
  try {
    return navigator.canShare({
      files: [new File([''], 'pushback.png', { type: 'image/png' })],
    });
  } catch {
    return false;
  }
};

export const download = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  // In the document, which Firefox wants for the click to download
  document.body.append(a);
  a.click();
  a.remove();
  // Safari and Firefox can drop a download whose address goes at once
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
};

// No text beside the picture: macOS's sheet copies the two as two files,
// and Slack pastes the picture twice.
// A share sheet only opens close to the press (Safari's is short).
/**
 * Share the card: the picture alone through the share sheet where there
 * is one, otherwise downloaded. No text beside it: macOS's sheet copies
 * the two as two files, and Slack pastes the picture twice.
 * `shared` or `saved`; `cancelled` when the sheet was closed without
 * sharing, which is not an error. Pass the `picture` drawn beforehand
 * (`resultImage`) where it can be: a share sheet only opens close to the
 * press (Safari's is short), and drawing takes a moment. A sheet that
 * refuses for any other reason gets the picture downloaded instead.
 */
export const shareResult = async (
  input: CardInput,
  { picture }: { picture?: Blob } = {},
): Promise<'shared' | 'saved' | 'cancelled'> => {
  const blob = picture ?? (await resultImage(input));
  if (canShareImage()) {
    try {
      await navigator.share({
        files: [new File([blob], fileName(input), { type: 'image/png' })],
      });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError')
        return 'cancelled';
    }
  }
  download(blob, fileName(input));
  return 'saved';
};
