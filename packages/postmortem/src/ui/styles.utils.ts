import type { ClassValue } from 'cva';
import { cx } from 'cva';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: ClassValue[]) => twMerge(cx(inputs));
