export interface LabEntry {
  slug: string;
  title: string;
  blurb: string;
  /** The entry's app icon on the home page, pixel art in its own size */
  icon: string;
  note?: string;
}

export const LAB_ENTRIES: readonly LabEntry[] = [
  {
    slug: 'postmortem',
    title: 'Postmortem',
    blurb:
      'A logic puzzle about small office crimes: read the statements, put everyone where they were and find out who was alone with the yoghurt. 50 incidents, from easy to properly hard.',
    icon: '/home/postmortem-icon.png',
  },
  {
    slug: 'pushback',
    title: 'Pushback',
    blurb:
      'A duel of comebacks, inspired by the insult sword fights in Monkey Island. Play a PM, Dev or Designer, out-talk three colleagues and then the Stakeholder. An experiment in how far you get vibe coding a whole game with Claude, pixel art included.',
    icon: '/home/pushback-icon.png',
  },
];

export const labUrl = (entry: Pick<LabEntry, 'slug'>) => `/lab/${entry.slug}`;

export const labEntry = (slug: string): LabEntry | undefined =>
  LAB_ENTRIES.find(entry => entry.slug === slug);
