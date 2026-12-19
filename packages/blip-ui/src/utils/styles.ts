import type { ClassValue } from 'cva';
import { cx } from 'cva';
import { defineConfig } from 'cva/config';
import { extendTailwindMerge } from 'tailwind-merge';

import { SPACING } from '../foundations/pixel';

const twMerge = extendTailwindMerge({
  extend: { theme: { spacing: Object.keys(SPACING) } },
});

/** Merge and deduplicate class names, later Tailwind classes winning */
export const cn = (...inputs: ClassValue[]) => twMerge(cx(inputs));

export type { ClassValue, VariantProps } from 'cva';

export const { cva } = defineConfig({ cx: cn });
