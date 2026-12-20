/**
 * The game's cheats (Postmortem's `cheats`, showing the solution) are on
 * for the dev server and Vercel preview deployments, never in production
 * or any other build. Read on the server, where Vercel sets `VERCEL_ENV`
 * for the build, as drafts do (`shouldShowDrafts`), so no `NEXT_PUBLIC_`
 * variable is needed
 */
export const cheatsOn = (
  env: Record<string, string | undefined> = process.env,
) => env.NODE_ENV === 'development' || env.VERCEL_ENV === 'preview';
