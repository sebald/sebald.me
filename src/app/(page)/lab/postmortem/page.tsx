import type { Metadata } from 'next';

import { cheatsOn } from '@/lib/cheats.utils';
import { PageToolbar } from '@/ui/page-toolbar';

import { APP } from './app';
import { TrackedGame } from './game';
import './postmortem.css';

export const revalidate = false;

// Not listed in the lab (`src/lib/lab.ts`) and not indexed until the game
// is playable; the lab entry, its tiles and the link previews come with it
export const metadata: Metadata = {
  title: APP.name,
  description: APP.description,
  robots: { index: false },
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
        {APP.name}
      </h1>
      <TrackedGame
        cheats={cheatsOn()}
        drafts={cheatsOn() ? await loadDrafts() : undefined}
      />
    </section>
  </>
);

export default PostmortemPage;
