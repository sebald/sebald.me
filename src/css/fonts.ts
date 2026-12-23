import { Fira_Code } from 'next/font/google';

export const fontMono = Fira_Code({
  weight: 'variable',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
  // Next.js would adjust Arial as the stand-in, whose letters differ in width:
  // lines broke elsewhere once the font arrived. These advance 0.6em a letter,
  // as Fira Code does, so the text stays where it was first painted
  adjustFontFallback: false,
  fallback: ['Menlo', 'DejaVu Sans Mono', 'Courier New', 'monospace'],
});
