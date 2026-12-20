import { createRSSFeed } from '@/lib/rss';
import { notesSource } from '@/lib/source';

export const revalidate = false;

export const GET = () => {
  const feed = createRSSFeed([...notesSource.getPages()]);

  return new Response(feed, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
