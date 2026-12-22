import type { Metadata } from 'next';

import { cheatsOn } from '@/lib/cheats.utils';
import { PageToolbar } from '@/ui/page-toolbar';

import { TrackedGame } from './game';
import { Models } from './models';

export const revalidate = false;

const title = 'Postmortem';

// Not listed in the lab (`src/lib/lab.ts`) and not indexed until the game
// is playable; the lab entry, its tiles and the link previews come with it
export const metadata: Metadata = {
  title,
  description: 'A logic puzzle about small office crimes.',
  robots: { index: false },
};

// Read here and passed on only where the cheats are on: a dynamic import in
// the game itself would put the drafts, solutions included, into a file
// production serves
const loadDrafts = async () =>
  (await import('@sebald/postmortem/drafts')).DRAFT_FILES;

const PostmortemPage = async () => (
  <>
    <PageToolbar />
    <section aria-labelledby="postmortem-title" className="pb-10 md:pb-16">
      <h1 id="postmortem-title" className="sr-only">
        {title}
      </h1>
      <Models />
      <TrackedGame
        cheats={cheatsOn()}
        drafts={cheatsOn() ? await loadDrafts() : undefined}
      />
    </section>
  </>
);

export default PostmortemPage;
