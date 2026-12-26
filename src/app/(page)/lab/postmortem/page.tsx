import type { Metadata } from 'next';

import { cheatsOn } from '@/lib/cheats.utils';
import { labEntry } from '@/lib/lab';
import { openGraphDefaults, twitterDefaults } from '@/lib/og';
import { PageToolbar } from '@/ui/page-toolbar';

import { APP } from './app';
import { TrackedGame } from './game';
import './postmortem.css';

export const revalidate = false;

const entry = labEntry('postmortem')!;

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
  manifest: `${APP.path}/manifest.webmanifest`,
  appleWebApp: { title: APP.name, statusBarStyle: 'black' },
};

// Read here and passed on only where the cheats are on: a dynamic import in
// the game itself would put the drafts, solutions included, into a file
// production serves
const loadDrafts = async () =>
  (await import('@sebald/postmortem/drafts')).DRAFT_FILES;

const PostmortemPage = async () => (
  <>
    <PageToolbar />
    <section
      data-app
      aria-labelledby="postmortem-title"
      className="pb-10 md:pb-16"
    >
      <h1 id="postmortem-title" className="sr-only">
        {entry.title}
      </h1>
      <TrackedGame
        cheats={cheatsOn()}
        drafts={cheatsOn() ? await loadDrafts() : undefined}
      />
    </section>
  </>
);

export default PostmortemPage;
