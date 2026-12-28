/**
 * The colours of the sheet on a cell's floor, all from Blip UI's roles. The
 * rim is the dark one of its two lines: with the yellow's own shade neither
 * reached 3:1 on the paler half of the floors (markers.test.ts)
 */
export const SHEET_TONES = {
  primary: {
    rim: 'color-mix(in srgb, var(--bui-primary-shade) 40%, var(--bui-primary-foreground))',
    line: 'var(--bui-primary-light)',
    fill: 'var(--bui-primary)',
  },
  danger: {
    rim: 'var(--bui-danger-rim)',
    line: 'var(--bui-danger-foreground)',
    fill: 'var(--bui-danger)',
  },
};

export type SheetTone = keyof typeof SHEET_TONES;
