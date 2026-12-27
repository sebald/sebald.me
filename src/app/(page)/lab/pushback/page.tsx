import type { Metadata } from 'next';

import { labEntry } from '@/lib/lab';
import { openGraphDefaults, twitterDefaults } from '@/lib/og';
import { PageToolbar } from '@/ui/page-toolbar';

import { APP } from './app';
import { TrackedGame } from './game';
import './pushback.css';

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
  manifest: `${APP.path}/manifest.webmanifest`,
  appleWebApp: { title: APP.name, statusBarStyle: 'black' },
};

// Page
// ---------------
// Not the article layout: the toolbar and the footer keep the page column,
// the stage breaks out of it to 960 pixels. The title screen names the
// game, so the heading is only for the outline.
const PushbackPage = () => (
  <>
    <PageToolbar />
    <section
      data-app
      aria-labelledby="pushback-title"
      className="pb-10 md:pb-16"
    >
      <h1 id="pushback-title" className="sr-only">
        {entry.title}
      </h1>
      <div className="stage-room">
        <TrackedGame />
      </div>
    </section>
  </>
);

export default PushbackPage;
