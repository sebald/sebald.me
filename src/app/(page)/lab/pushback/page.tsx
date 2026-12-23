import type { Metadata } from 'next';

import { labEntry } from '@/lib/lab';
import { openGraphDefaults, twitterDefaults } from '@/lib/og';
import { PageToolbar } from '@/ui/page-toolbar';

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
};

// Page
// ---------------
// Not the article layout: the toolbar and the footer keep the page column,
// the stage breaks out of it to 960 pixels. The title screen names the
// game, so the heading is only for the outline.
const PushbackPage = () => (
  <>
    <PageToolbar />
    <section aria-labelledby="pushback-title" className="pb-10 md:pb-16">
      <h1 id="pushback-title" className="sr-only">
        {entry.title}
      </h1>
      {/* The stage measures the window before it has its size: its room is
          kept until then, so the footer doesn't jump. Upright it fills the
          small viewport; otherwise 320 x 214 at up to 3x, 24px clear of the
          window's edges */}
      <div className="not-has-data-settled:portrait:min-h-svh not-has-data-settled:landscape:pointer-fine:min-h-[min(642px,100svh-48px,(100vw-48px)*214/320)]">
        <TrackedGame />
      </div>
    </section>
  </>
);

export default PushbackPage;
