export const shouldShowDrafts = (
  env: Record<string, string | undefined> = process.env,
) => env.NODE_ENV === 'development' || env.VERCEL_ENV === 'preview';

export const isVisible = (
  entry: { draft?: boolean },
  showDrafts = shouldShowDrafts(),
) => showDrafts || !entry.draft;
