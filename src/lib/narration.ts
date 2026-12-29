// File size by note slug, set in `next.config.mjs`
const bytesBySlug: Record<string, number> = JSON.parse(
  process.env.NARRATION_BYTES ?? '{}',
);

export const narrationOf = (slugs: string[]) => {
  const slug = slugs.join('/');
  const bytes = bytesBySlug[slug];
  return bytes === undefined ? undefined : { url: `/audio/${slug}.mp3`, bytes };
};

export const narrationUrl = (slugs: string[]) => narrationOf(slugs)?.url;
