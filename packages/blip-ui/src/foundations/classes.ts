import { SPACING } from './pixel.ts';

export const utilityOf = (token: string) =>
  token.split(/:(?![^[(]*[\])])/).at(-1)!;

export const SPACES =
  /^-?(?:p[xytrblse]?|m[xytrblse]?|gap(?:-[xy])?|space-[xy]|inset(?:-[xy])?|top|right|bottom|left|start|end)-(.+)$/;

const PART_VARS = [
  '(--b-px)',
  '(--b-pad)',
  '(--b-inline)',
  '(--b-x)',
  '(--t-ring)',
  '(--t-over)',
  '(--t-inline)',
  '(--s-bottom)',
  '(--s-top)',
];

export const RAW_STEP = /--bui-px\)\s*\*|^\(--bui-px\)$/;

const spacingOk = (value: string) => {
  if (['0', 'auto', 'full', 'px'].includes(value)) return true;
  if (/^\d+\/\d+$/.test(value)) return true;
  if (value in SPACING || PART_VARS.includes(value)) return true;
  return /^[[(]/.test(value) && !RAW_STEP.test(value);
};

export const offScaleSpacing = (utility: string) => {
  const value = SPACES.exec(utility)?.[1];
  return value !== undefined && !spacingOk(value);
};

export const fractionalPixels = (token: string) =>
  /var\(--(?:bui-)?px\)\s*\*\s*\d*\.\d/.test(token) ||
  /var\(--(?:bui-)?px\)\s*\*\s*[\d.]+\s*[+-]\s*[\d.]+px/.test(token);

export const TEXT_SIZES = ['0.75', '0.85', '1', '2'] as const;

export const offScaleText = (utility: string) => {
  const size =
    /^text-\[([\d.]+)em\]$/.exec(utility)?.[1] ??
    /^text-(xs|sm|base|lg|xl|\dxl)$/.exec(utility)?.[1];
  return (
    size !== undefined && !(TEXT_SIZES as readonly string[]).includes(size)
  );
};

export const ownOpacity = (utility: string) => {
  const value = /^opacity-(\d+)$/.exec(utility)?.[1];
  return value !== undefined && value !== '0' && value !== '100';
};

export const ownLayer = (utility: string) => {
  const value = /^-?z-(.+)$/.exec(utility)?.[1];
  return (
    value !== undefined &&
    value !== '1' &&
    !/^\(--bui-layer-[a-z]+\)$/.test(value)
  );
};

export const slantedClip = (token: string) => /clip-path:polygon\(/.test(token);
