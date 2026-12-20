import type { BentoLayout } from '@/ui/bento';

export interface LabEntry {
  slug: string;
  title: string;
  blurb: string;
  bento?: { layout: BentoLayout; tiles: readonly string[] };
  note?: string;
}

export const LAB_ENTRIES: readonly LabEntry[] = [
  {
    slug: 'pushback',
    title: 'Pushback',
    blurb:
      'A duel of comebacks, inspired by the insult sword fights in Monkey Island. Play a PM, Dev or Designer, out-talk three colleagues and then the Stakeholder. An experiment in how far you get vibe coding a whole game with Claude, pixel art included.',
    bento: {
      layout: 'four-piece',
      tiles: [
        '/home/pushback-tile-scene.webp',
        '/home/pushback-tile-wordmark.webp',
        '/home/pushback-tile-roles.webp',
        '/home/pushback-tile-title-menu.webp',
      ],
    },
  },
];

export const labUrl = (entry: Pick<LabEntry, 'slug'>) => `/lab/${entry.slug}`;

export const labEntry = (slug: string): LabEntry | undefined =>
  LAB_ENTRIES.find(entry => entry.slug === slug);
