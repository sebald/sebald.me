import type { Metadata } from 'next';

import { cheatsOn } from '@/lib/cheats.utils';
import { PageToolbar } from '@/ui/page-toolbar';

import { TrackedGame } from './game';

export const revalidate = false;

const title = 'Postmortem';

// Not listed in the lab (`src/lib/lab.ts`) and not indexed until the game
// is playable; the lab entry, its tiles and the link previews come with it
export const metadata: Metadata = {
  title,
  description: 'A logic puzzle about small office crimes.',
  robots: { index: false },
};

const PostmortemPage = () => (
  <>
    <PageToolbar />
    <section aria-labelledby="postmortem-title" className="pb-10 md:pb-16">
      <h1 id="postmortem-title" className="sr-only">
        {title}
      </h1>
      <TrackedGame cheats={cheatsOn()} />
    </section>
  </>
);

export default PostmortemPage;
