import type { Metadata } from 'next';

import { labEntry } from '@/lib/lab';
import { openGraphDefaults, twitterDefaults } from '@/lib/og';
import { PageToolbar } from '@/ui/page-toolbar';

import { TrackedGame } from './game';

export const revalidate = false;

const entry = labEntry('pushback')!;

export const metadata: Metadata = {
  title: entry.title,
  description: entry.blurb,
  openGraph: {
    ...openGraphDefaults,
    title: entry.title,
    description: entry.blurb,
    type: 'website',
  },
  twitter: twitterDefaults,
};

const PushbackPage = () => (
  <>
    <PageToolbar />
    <section aria-labelledby="pushback-title" className="pb-10 md:pb-16">
      <h1 id="pushback-title" className="sr-only">
        {entry.title}
      </h1>
      <TrackedGame />
    </section>
  </>
);

export default PushbackPage;
