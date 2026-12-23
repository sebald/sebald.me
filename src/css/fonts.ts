import { Fira_Code } from 'next/font/google';

export const fontMono = Fira_Code({
  weight: 'variable',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
  // Next.js would adjust Arial as the stand-in, whose letters differ in width:
  // lines broke elsewhere once the font arrived. Ours are in
  // `fallback-fonts.css`
  adjustFontFallback: false,
  fallback: ['Fira Code Letters', 'Fira Code Symbols', 'monospace'],
});
