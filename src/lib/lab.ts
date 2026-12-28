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
      'A spin on sudoku, with small office crimes. Read the statements, work out where everyone was and find out who did it. 50 incidents for your commute, or while waiting for your coding agent.',
    icon: '/home/postmortem-icon.png',
  },
  {
    slug: 'pushback',
    title: 'Pushback',
    // The no-break spaces keep the punchline whole; on a phone it wraps after "..."
    blurb:
      'The insult sword fights from Monkey Island, moved into the office. Pick PM, Dev or Designer, out-talk three colleagues and then take on the Stakeholder: final boss... and\u00a0your\u00a0boss.',
    icon: '/home/pushback-icon.png',
  },
];

export const labUrl = (entry: Pick<LabEntry, 'slug'>) => `/lab/${entry.slug}`;

export const labEntry = (slug: string): LabEntry | undefined =>
  LAB_ENTRIES.find(entry => entry.slug === slug);
