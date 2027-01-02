# AGENTS.md

This file provides guidance to coding agents working with code in this repository.

## Project Overview

Personal blog and portfolio built with Next.js 16, React 19, TypeScript, and Fumadocs for MDX content management. Uses Tailwind CSS v4 with custom OKLCH color tokens.

## Commands

```bash
pnpm dev              # Start dev server (port 3000)
pnpm build            # Production build
pnpm perf:check       # Fail if a built page is over its performance budget (run `pnpm build` first), see Performance
pnpm lint             # oxlint
pnpm format           # oxfmt formatting
pnpm format:check     # oxfmt check (no writes)
pnpm types:check      # Full type check (fumadocs + next + tsc)
pnpm typecheck        # Quick tsc --noEmit
pnpm test             # Run tests (Node test runner)
pnpm test:lib:watch   # Watch mode for tests
pnpm narrate          # Render narrations of changed notes (Python, see Narration)
pnpm narrate:check    # Fail if a note's narration is missing or outdated
pnpm pushback:simulate [runs] [recall] [guess] # Pushback balance check: a modelled player plays full runs (`MODE=easy|hard`)
pnpm test:game        # The game played through its screens (Playwright, against the dev server)
pnpm vrt:game         # The same plus a screenshot of each screen (Docker)
pnpm vrt:game:update  # Regenerate the game's screenshot baselines (Docker)
pnpm vrt              # Visual regression tests (Docker)
pnpm vrt:update       # Regenerate screenshot baselines (Docker)
pnpm vrt:update:ci    # Regenerate baselines in CI and commit them to the current branch (no Docker), Blip UI's too
pnpm changeset        # Record a change to a package (Changesets), committed with it
pnpm changeset:check  # Fail if a changed package has no changeset naming it (CI runs it)
pnpm version-packages # Bump the packages' versions from the pending changesets, write their CHANGELOG.md
pnpm storybook        # Blip UI's Storybook (port 6006)
pnpm blip:check        # The checks CI runs for Blip UI work, in parallel, picked by changed paths (`--all` for every one)
pnpm blip:spec [spec ...] # Blip UI's behaviour specs against a static Storybook build, locally (`--changed`)
pnpm blip:shots <story-id> ... # Screenshots stories at three sizes and runs the layout checks
pnpm blip:sheet [<rev>]  # A contact sheet of the baselines a commit changed, old beside new
pnpm vrt:blip-ui       # Visual regression tests of Blip UI's stories (Docker)
pnpm vrt:blip-ui:update # Regenerate Blip UI's baselines (Docker)
```

CI runs `lint`, `format:check`, `test`, Blip UI's docs build (`pnpm --filter @sebald/blip-ui run prepack`, what the `blip` CLI reads) and, in their own jobs, `narrate:check`, the performance budget (`pnpm build && pnpm perf:check`) and the changeset check (see Versioning) on every pull request (keep the jobs' commands in sync with the scripts). Lint warnings don't fail CI; errors do. The visual regression workflow also runs on every pull request.

Vercel builds only `main` and branches named `preview/<name>` (`vercel.json` `git.deploymentEnabled`); name a branch `preview/...` when someone needs to open it on Vercel, every other name never reaches it. A `preview/` push is skipped when nothing the site renders changed (`scripts/vercel-ignore-build.sh`), but a skip is still billed as about a minute.

### Tests first

- A bug fix, and any change to a game's rules (`packages/*/src/lib` of both games), starts with a test that fails for the right reason, then the fix. The pull request names that test and how it failed
- Not for looks and movement, where pictures and clips are the check, and not where a test would be slow or brittle

### The game's flows

- `tests/game/` (`playwright.game.config.ts`): Pushback played by keys (desktop) and by taps (a phone), from the title through a duel won and one lost, the pause, leaving, options, the save, the demo. Run `pnpm test:game` after any change to the game or to the Blip UI parts it uses; it reuses a running `pnpm dev` (port 3000, `GAME_PORT` for another) and the installed Chrome
- No screenshots, so it runs on macOS too. It reads only what a player and a screen reader get: the screen's region (`Pushback, …`), roles and names, `aria-current` and the live region, never a class, so it holds while the UI underneath is rebuilt
- Repeatable: the clock stands still (a run's and a duel's seed is the time) and `Math.random` is seeded; a duel is won with the counters from the game's own lines (`playDuel`), not by luck
- Every test fails on an error in the console
- A test starts deep in a run by opening the game on a save (`openWith(page, saveWith({ beaten, mode, glossary }))`): written to storage before the page loads, as a returning player's, built with the game's own save functions. No test-only code in the game
- `screens.spec.ts` (`@screens`): a screenshot of each screen's stage, desktop and phone, baselines in `tests/game/__screenshots__`. Linux only (the Playwright image or CI); on a Mac they are skipped, `GAME_SCREENS=1` runs them to try a change, never to commit its PNGs. The clock is held (`holdClock`) and moves only by `press`/`settle`, which wait for the page to rest first, so animations show the same frame every run. `pnpm vrt:update:ci` regenerates them with the site's and Blip UI's
- The "Game" workflow runs it on pull requests that touch the game, Blip UI (the screens are built from it), the site's `src/css`, the game's page or the suite, and by hand (`workflow_dispatch`)

### Visual Regression Tests

- Playwright screenshot tests in `tests/visual/`, baselines committed in `tests/visual/__screenshots__/` (desktop + mobile)
- Covers `/inventory` (full page plus opened dialog/menu/toast/tooltip states), two published notes and the 404 page
- Always run through `pnpm vrt` / `pnpm vrt:update`, which use the `mcr.microsoft.com/playwright` Docker image. Baselines are Linux-only; running Playwright directly on macOS produces false diffs
- Intended style changes: run `pnpm vrt:update` and commit the updated PNGs, or, without Docker, push the branch and run `pnpm vrt:update:ci`. The script starts the "Update Visual Baselines" workflow (regenerates them in the same image and commits them to the branch), pulls the commit and approves the pull request checks GitHub holds for it. It needs a clean tree with HEAD equal to `origin/<branch>`, picks the suites (site, Blip UI, game) from the paths the branch changed (`--suite <list>` to name them), passes them to the workflow's `suite` input, which verifies them once more without `--update-snapshots` after committing, and cancels the run if the branch moves meanwhile
- The Docker image tag in `.github/workflows/visual.yml` and `visual-update.yml` must match the `@playwright/test` version (Renovate groups them); a Playwright bump may need `pnpm vrt:update`
- On CI failure, download the `playwright-report` artifact and open `index.html` for the diff viewer

## Decision desk

Questions and news for the user about the lab's games and Blip UI go on one page, the [Decision desk](https://claude.ai/artifact/Lb3Lq1MgpadLVQRKAT37Tv) (a Claude artifact private to the user, read and written with the `claude-artifacts` MCP tools). It also shows the pull requests waiting to be merged.

- Read its document `meta/guide` first: how to write an entry, record an answer and keep the merge queue up to date
- The user answers in chat with the entry's number and option (`7 A`), in any session. In chat, name only the number and one line about it
- An entry is a record, not permission: before a step that needs the user's yes, check the user's own message

## Architecture

### Content System

- MDX content lives in `content/notes/` (blog posts) and `content/misc/` (pages)
- Each note is a date-prefixed folder: `content/notes/2026-01-14-slug-title/index.mdx` (date stripped from URL); images live next to `index.mdx`
- Use PNG or WebP for note images, not AVIF: Vercel's image optimizer serves AVIF sources at full size instead of resizing them
- A note's link preview is `og.webp` (1200x630) in its folder, served at `/og/<slug>.webp`; without one the route falls back to a generated logo card, so add one for every note with a header image
- Frontmatter images are served by `/api/content-image` with their content hash as `?v=` (added at build time), so a regenerated image keeps its file name and still gets a new URL; the route caches versioned URLs for a year in the browser and on the CDN
- Fumadocs compiles MDX on install → generates `.source/` directory
- Content loaders in `src/lib/source.ts` expose `notesSource` and `miscSource`
- Writing or editing a note's prose follows `content/WRITING.md` (the writing guide); `/blog-article-review` reviews a draft against it

### Narration

- Each note can have an audio narration at `public/audio/<slug>.mp3`; the note page shows a listen button in its toolbar only when the file exists (`narrationUrl` in `src/lib/narration.ts`; the files are listed in `next.config.mjs`, so restart `pnpm dev` after adding one)
- Rendered locally with Kokoro (voice `af_heart`) by `scripts/narrate/narrate.py`, never in CI. Needs `uv`, `ffmpeg` and `espeak-ng` (`brew install uv ffmpeg espeak-ng`); `pnpm narrate` sets up the pinned Python environment on first run
- Run `pnpm narrate` after a note's text is final and commit the MP3 together with `public/audio/narrations.json`, which records a fingerprint of each note's spoken text. Unchanged notes are skipped; `--dry-run` prints what will be read, `--force` re-renders
- CI fails when a published note has no narration or its text (or `pronunciations.json`) changed since it was rendered, even for a typo fix: run `pnpm narrate` and commit the result
- The inventory's example clip is `public/audio/examples/inventory.mp3`, rendered with `pnpm narrate --example`
- Figures (self-closing components) and code blocks are left out of the narration on purpose
- Words the voice gets wrong go into `scripts/narrate/pronunciations.json` (respelling or `[word](/phonemes/)`), then re-render
- The player loads nothing until someone presses play (`preload="none"`), files are served statically so seeking uses range requests

### Key Directories

- `src/app/` - Next.js app router pages
- `src/lib/` - Utilities, content loaders, rehype plugins
- `src/ui/` - React components using CVA for variants
- `src/css/` - Tailwind styles and theme tokens (`theme.css` defines color system)
- `content/` - MDX content files
- `packages/` - pnpm workspace packages, consumed as source (no build step; Next compiles them)

### Packages

- `packages/blip-ui` (`@sebald/blip-ui`): Blip UI, the design system for the lab's pixel games. No game data, no assets, no `next/*`. Before building or changing a component, screen or pattern, read `src/building-components.mdx` (naming, props, composition, placement, shared parts, motion, focus, examples, comments) and the foundations it points to (`src/foundations/colour.mdx`, `focus.mdx`, `spacing.mdx`); they are the rules, this is only the summary:
  - Tokens are CSS variables only (`src/tokens.css`, `--bui-*` roles); a game sets its own values for the same names on its stage. Colours only through those tokens; yellow (`--bui-primary`) only for "look here" (cursor, focus, next step, the player's side), never a button face, a frame or a large area
  - Components take `variant`, `size` and a `className` merged last, styles in a `*.styles.ts` beside them (cva). A new component only for new behaviour; a different look is a `variant`. Parts are children, never JSX through a prop; the parent places its children by `data-slot`, a child places nothing itself
  - Lengths in stage pixels, spacing by role (`gap-related`, `p-window`, …), never a number; focus only as the kit's mark, never an outline that grows a control; motion by what moves (UI by a short `ease-bui-*` transition, game art by stepped keyframes, list navigation not at all). New or changed motion also follows the `emil-design-eng` skill, where these rules are stricter they win
  - Sounds through `useFeedback()`, the scale through `usePixels()`; Base UI where a headless primitive fits (Tabs)
  - Orient on game UI guidelines (Xbox Accessibility Guidelines, Game Accessibility Guidelines, engine UI navigation, Game UI Database), not only web conventions; `building-components.mdx` lists what each is for
  - Checked, so a test tells you when you break them: `src/foundations/uniformity.test.ts` (spacing, text sizes, `bui-disabled`, `data-slot`, motion), `story-options.test.ts` (story controls vs. prop unions), the visual tests' layout checks (cursor room, overflow, `tests/visual/layout.ts`) and `blip validate` (the `*.blip-rules.yaml` next to each foundation)
- Verifying Blip UI work locally, in order of cost: `pnpm blip:check` (`scripts/blip-check.mjs`) runs in parallel what CI does, by what changed against `origin/main` and the working tree: docs, MDX, rules and examples only run the docs build (`prepack`), format and the changeset check; any `.ts`/`.tsx` under a package's `src` or `cli` adds typecheck, the site's `types:check` (what `next build` type-checks, packages included), lint and the unit tests; `--all` runs every step. One line per step with its time, exit 1 on a failure. `pnpm blip:spec [name ...]` (`pnpm --filter @sebald/blip-ui test:spec`) builds Storybook once (about 15 s) and runs the behaviour specs of `tests/visual` (all but `stories.spec`, the Linux-only screenshots) against the static build, on a free port so never another worktree's build, first project, no retries, line reporter, in the installed Chrome off Linux; names match a spec or a prefix (`picker` runs every `picker*`), `--changed` runs the specs of the changed folders (`src/components/<x>/` and `src/patterns/<x>/` run `<x>*.spec.ts`; something shared, tokens, styles, stage, hooks, utils, `index.ts`, `.storybook`, runs all), `--no-build` reuses `storybook-static`. No temp config, no dev server. `pnpm blip:shots <story-id> ...` screenshots stories at 720x405 (scale 2.25), 960x540 (3) and the phone's 402x714 (tall) from the running Storybook, or the static build when none answers, runs `escapes` and `cursorRoom` on each and prints the paths and the faults; `pnpm blip:sheet [<rev>]` writes one HTML page with the baselines a commit changed, old beside new. A hook in `.claude/settings.json` formats a file with oxfmt after an edit
- Blip UI's docs are its Storybook (`packages/blip-ui/.storybook`, Vite): per component a story file and an MDX page with the guidelines. Stories: one `Default` whose args are the props' defaults, one `Overview` with every variant × size and state side by side (what the visual tests cover), and otherwise only compositions, each rendering an example file from the page's `examples/` folder (the pack step copies those to `docs/examples/` for `blip examples`, see `building-components.mdx`); never a story per variant or size. Its visual regression tests (`packages/blip-ui/tests/visual`) screenshot every story from the built Storybook's index, wide at 3x and 1x and tall on a 402 × 714 phone at its scale (402 / 320), in the same Docker image as the site's; a story tagged `no-vrt` is left out, one tagged `no-vrt-<shot>` (`no-vrt-1x`) skips that shot. A baseline is only what the story looked like when it was taken, faults included, so each shot also fails when part of the story lies outside `#storybook-root` or a part of the kit or its text is cut off by a container that hides its overflow, a window past the stage's edge (`tests/visual/layout.ts`), and new or changed baselines are looked at before they are committed. The "Blip UI Visual Regression" workflow runs them on pull requests that touch the kit
- `packages/pushback` (`@sebald/pushback`): the lab's game, built on Dither (its `styles.css` maps the palette onto Blip UI's roles), mounted at `/lab/pushback`. Its logic in `src/lib`, its UI in `src/ui`, its art in `src/assets`
- Independent of the site: no `@/` imports (its own `tsc` run, `pnpm --filter @sebald/pushback typecheck`, fails on one), its own `cn`/`cva` copy, and its own CSS (`src/styles.css`: the `tall:`/`touch:` variants, the stage's leading, the game's keyframes), which the game's page imports after Blip UI's (`src/app/(page)/lab/pushback/pushback.css`, a superset of `src/css/styles.css`, so no other page carries the games' CSS)
- The site imports only `Game` and its event types from the package root (and its CSS); the game's flows read its rules by subpath (`@sebald/pushback/lib/<module>`). There is no workbench page: Blip UI's pieces are tuned in its Storybook, the game's in the game
- Tracking: `Game`'s `onEvent` gets a typed `PushbackEvent` (`src/lib/events.ts`: the game opened, a screen or title view shown, a run started, continued or finished, a duel started, paused, left or ended, the mode switched, the save erased, the result shared); the same event bubbles from the game's root as the DOM event `pushback:event` (`PUSHBACK_EVENT`), which the flows record (`recordEvents`). Builders are pure, from the save and the duel; a screen sends through `useTrack()` from a handler, never inside a state updater. The demo sends nothing. The site's wrapper (`src/app/(page)/lab/pushback/game.tsx`) forwards a few to Vercel Analytics through `pushbackAnalytics` (`src/lib/analytics.ts`), two properties each
- `packages/postmortem` (`@sebald/postmortem`): the lab's deduction game, mounted at `/lab/postmortem`. How it works is in `docs/postmortem/postmortem-spec.md`, what comes after the release (decided, ideas, known faults) in `docs/postmortem/after-release.md`, what both games will share in `docs/shared-assets.md`
- `pnpm test` runs the packages' tests too

### Versioning (packages only)

- Blip UI and Pushback carry their own versions, kept with Changesets (`.changeset/`); the site (the root package) has none. Both are private: versions and `CHANGELOG.md` only, nothing is published or tagged
- A pull request that changes a package's code adds a changeset: `pnpm changeset` (or a file `.changeset/<name>.md` with `'@sebald/<package>': patch | minor | major` in its frontmatter and one line for the changelog). CI fails without one (`pnpm changeset:check`, `scripts/changesets/`): each changed package must be named by a changeset
- What counts is `changedFilePatterns` in `.changeset/config.json`: a package's `src/` and `cli/` (its MDX docs included), not its tests (`*.test.*`), stories, `package.json` (so Renovate's bumps pass) or config. The site's own files never count
- A change there that needs no release (a refactor, a typo in a comment) adds an empty changeset: `pnpm changeset --empty`. Only when every changeset is empty does it cover the changed packages; next to one that names a package, the others still need theirs
- While a package is below 1.0, a breaking change is `minor`, everything else `patch`
- To release, run `pnpm version-packages` on `main`'s state and open its result as a pull request: it consumes the changesets, bumps `package.json` and writes each package's `CHANGELOG.md`

### Content Frontmatter (notes)

```yaml
title: Required
description: Required
date: YYYY-MM-DD (optional, extracted from filename if omitted)
image: ./hero.webp | { src: ./scene.webp, poster: ./poster.png } (pixel art pre-scaled with hard edges, usually animated; the poster replaces it for reduced motion; `still.webp` next to it, its first frame, is inlined into the page and shows until the scene has loaded, written by the skill's `still.mjs`; optional `hotspots`, hidden objects named on hover and remarked on on click, in native pixels of the scene's `native.png`; see `.claude/skills/pixel-header`) (optional)
draft: boolean (optional)
topics: string[] (optional)
```

### Styling

- Tailwind v4 with `@theme` directive in `theme.css`
- Colors use OKLCH model (mist-50 to mist-950)
- CVA for component variants (see `src/ui/button.tsx`)
- `cn()` utility from `src/lib/styles.utils.ts` for class merging
- Import `cva` from `@/lib/styles.utils` (not `'cva'`), it merges classes with tailwind-merge
- Every `src/ui` component that renders a styled element accepts `className` and merges it last:
  - Plain elements: pass it to the cva call, `styles({ variant, className })`
  - Base UI parts: `mergeClassName(styles(...), className)`, which also handles Base UI's `className={state => ...}` form

### Performance

The first paint waits for nothing but the document. `pnpm perf:check` holds every built page to a budget (`scripts/perf-budget/budget.ts`: first-load JavaScript, inlined CSS, no blocking stylesheet, no script from outside the build, prerendered); a new page gets the tightest one. Over budget, look for the cause before raising a number:

- What a reader has to ask for loads when they do: the note's menu, the toasts and the narration's slider are split with `import()`. Split from a client component, `dynamic` in a server component doesn't split the client code it reaches
- A split part that fails to load (offline, or its file gone after a deploy) must not take the page with it, which a rejected `lazy` or `dynamic` does: handle the rejection, and let the next press retry (`toast.tsx`, `note-actions.tsx`) or show something plain (`codeblock-lazy.tsx`)
- The root layout and `not-found.tsx` are part of every page's first load. Keep Base UI and `cva` (it brings tailwind-merge) out of their client components; merge classes in a server component and pass the string down (`logo-time.tsx`)
- Postmortem's title loads without the rest of the game: what is behind it comes with `ui/screens.ts` once the title is on show, so nothing the title imports may import a screen, a dialog or `assets/art.ts` (the title's own pictures are in `assets/opening.ts`) or an incident file (it knows their numbers and severities from `incidents/listed.ts`; a new incident goes in there too). Its schemas use `zod/mini`; the full `zod` was the largest part of the game's code
- Images render on the server: `getImageProps` and an `<img>` rather than `next/image`, which adds client code
- A note's header shows from the first paint: its `still.webp` is part of the HTML (35 KB at most), and `<link rel="expect">` holds the first paint until it is parsed (`src/ui/pixel-image.tsx`)
- The homepage's riverbank shows from the first paint: a lossy still of it is part of the HTML (`src/app/_river/stills/`, 33 KB at most), and `<link rel="expect">` holds the first paint until it is parsed. Run `node scripts/river-stills.mjs` after changing a scene
- Nothing above the fold starts hidden until JavaScript runs (`opacity-0` until loaded), and what is measured in the browser has its room reserved (the Pushback stage)
- The budget can't see what starts hidden, layout shift, the weight of images, fonts and the document, or scripts imported after the load: check those by hand
- `src/css/styles.css` names its sources; a package's styles are never imported there but by the page that needs them, in a sheet that imports `styles.css` first (`pushback.css`, `postmortem.css`): two separate sheets override each other's utilities

### Comments

- The code says what it does through names, types and tests, not comments. A comment says what the code cannot: why it is this way where it looks like it could be simpler or "fixed" (a choice made on purpose, an alternative ruled out, an order that matters), where a number comes from (a source, a measurement, the tuning behind it), a browser's or a library's quirk, an outside limit (Vercel Analytics' two properties per event), a link to the issue or spec behind it
- Comments that tooling reads are code and stay: in Blip UI the doc comments on exported component props (the docs build reads each one's description and `@default`, `cli/build/props.ts`, and the props snapshot test fails when one goes missing), the doc comment above an example's exported component (its summary in `blip examples`), the `// expect:` lines of the validate fixtures and the doc comment on each validate check, which starts with the id of the rule it enforces (`C-BUTTON-4: …`). The doc comment of something a package exports to its users is its contract
- A rule a comment would only ask for ("keep in sync with", "do not remove") becomes a type, a test or a lint where one is cheap; until then the comment stays
- No narration, section banners or commented-out code. A lint suppression only where the rule is wrong for that line, with its reason after `--`
- pstack's `no-comments` skill reviews a change against this

### Path Aliases

- `@/*` → `./src/*`
- `fumadocs-mdx:collections/*` → `.source/*`

## Auto-generated Files (do not edit)

- `.source/` - Fumadocs compiled collections
- `next-env.d.ts` - Next.js types
- `.next/` - Build output
- `src/ui/logo-dither.ts` - Generated logo paths (excluded from formatting)

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
