import { formatPagesForLLM, notesSource, sortByDate } from '@/lib/source';

export const revalidate = false;

export const GET = async () => {
  const pages = sortByDate([...notesSource.getPages()]);
  const text = await formatPagesForLLM(pages);
  return new Response(`# sebald.me - Content Archive\n\n${text}`, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
