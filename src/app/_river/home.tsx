import { LAB_ENTRIES, labUrl } from '@/lib/lab';
import { notesSource, sortByDate } from '@/lib/source';
import { AppIcon, type AppIconProps } from '@/ui/app-icon';
import { Headline } from '@/ui/headline';
import { Link } from '@/ui/link';
import { PixelHotspots } from '@/ui/pixel-hotspots';
import { Text } from '@/ui/text';
import { Wordmark } from '@/ui/wordmark';

import { discoveries } from './discoveries';
import { inlinePictures } from './inline';
import { Landscape } from './landscape';
import styles from './river.module.css';
import type { Light } from './scene';
import { scenes } from './sky';

const LAST_ID = 'river-end';

const River = ({ period }: { period: Light }) => {
  const { still, overlay } = inlinePictures(period);
  return (
    <header className={`${styles.hero} relative isolate overflow-hidden`}>
      {/* Holds the first paint until the header is parsed, so a slow line doesn't
          show the sky's flat colour before the still. Names the header's last
          element, as Chrome stops waiting at a start tag. Browsers without
          `expect` ignore it */}
      <link rel="expect" href={`#${LAST_ID}`} blocking="render" />
      {/* For those browsers: React moves it to the head, so the still has arrived
          before there is a page to paint. The copy costs next to nothing
          compressed. Not a preload link, which Next.js repeats in what it
          prefetches for every link to this page */}
      <meta name="still" content={still} />
      <Landscape
        period={period}
        src={scenes[period].src}
        still={still}
        overlay={overlay}
      />
      <div className={`${styles.identity} pointer-events-none absolute grid`}>
        <Wordmark as="h1" />
        <Text className="text-mist-100">
          Software Architect at Reservix, Freiburg
        </Text>
      </div>
      <div id={LAST_ID} className={styles.targets} aria-hidden="true">
        <PixelHotspots hotspots={discoveries} />
      </div>
    </header>
  );
};

const formatDate = (date: Date | string) =>
  new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

const Label = ({
  children,
  muted = false,
}: {
  children: string;
  muted?: boolean;
}) => (
  <Headline
    level="3"
    className={`text-[0.8125rem] font-medium tracking-[0.08em] uppercase md:text-xs ${muted ? 'text-muted-foreground' : 'text-mist-300'}`}
  >
    {children}
  </Headline>
);

const sentences = new Intl.Segmenter('en', { granularity: 'sentence' });

const NotePreview = ({ description }: { description: string }) => {
  const opening =
    sentences.segment(description).containing(0)?.segment.trimEnd() ?? '';
  return (
    <Text className="max-sm:text-pretty">
      {opening}
      <span className="max-sm:hidden">{description.slice(opening.length)}</span>
    </Text>
  );
};

const NotesList = () => {
  const [latest, ...earlier] = sortByDate(notesSource.getPages());
  if (!latest) return null;
  const groups = [
    { label: 'Latest note', items: [latest], featured: true },
    { label: 'Earlier notes', items: earlier, featured: false },
  ];
  return groups.map(
    ({ label, items, featured }) =>
      items.length > 0 && (
        <section
          key={label}
          className={featured ? 'grid gap-6' : 'grid gap-6 sm:gap-10'}
        >
          <Label muted={!featured}>{label}</Label>
          <ul className="grid gap-18 sm:gap-20">
            {items.map(note => (
              <li key={note.url} className="relative grid gap-3 sm:gap-2">
                {note.data.date && (
                  <Text variant="muted" size="caption" as="span">
                    <time dateTime={String(note.data.date)}>
                      {formatDate(note.data.date)}
                    </time>
                  </Text>
                )}
                {/* Each note carries its header's still, so only the one most
                    readers open is worth loading ahead */}
                <Link
                  href={note.url}
                  variant="stretched"
                  prefetch={featured ? undefined : false}
                >
                  <Headline
                    level="2"
                    as="h2"
                    className={
                      featured
                        ? 'text-xl leading-tight tracking-tight'
                        : undefined
                    }
                  >
                    {note.data.title}
                  </Headline>
                </Link>
                {note.data.description && (
                  <NotePreview description={note.data.description} />
                )}
              </li>
            ))}
          </ul>
        </section>
      ),
  );
};

// The title's link covers the whole entry, the icon included. The line under
// the text only shows that it can be pressed, so screen readers skip it, and
// hover brightens that line alone, not the title as in the notes list
const Entry = ({
  as: As = 'div',
  icon,
  name,
  href,
  text,
  action,
}: {
  as?: 'div' | 'li';
  icon: AppIconProps;
  name: string;
  href: string;
  text: string;
  action: string;
}) => (
  <As className="group/entry relative grid grid-cols-[auto_1fr] items-center gap-4 sm:grid-cols-[6rem_1fr] sm:grid-rows-[auto_1fr] sm:items-start sm:gap-x-4.5 sm:gap-y-3">
    <div className="sm:row-span-2">
      <AppIcon {...icon} />
    </div>
    <Link
      href={href}
      variant="stretched"
      className="w-fit no-underline after:-inset-3 after:rounded-2xl hover:text-inherit"
    >
      <Headline level="2" as="h2">
        {name}
      </Headline>
    </Link>
    <div className="col-span-2 grid gap-4 sm:col-span-1 sm:col-start-2">
      <Text className="text-pretty">{text}</Text>
      <div aria-hidden>
        <Text
          as="div"
          variant="muted"
          className="flex min-h-6 items-center text-sm leading-relaxed transition-colors duration-150 group-has-[a:hover]/entry:text-link"
        >
          <span className="underline decoration-link/15 underline-offset-3 transition-colors duration-150 group-has-[a:hover]/entry:decoration-link/75">
            {action}
          </span>
        </Text>
      </div>
    </div>
  </As>
);

const MARIGOLD = 'https://www.marigold-ui.io';

const CurrentWork = () => (
  <section className="grid gap-10">
    <Label>Current work</Label>
    <Entry
      icon={{
        src: '/home/marigold-icon.svg',
        // The white light vanishes on a ground this light
        className:
          '[--ui-lit-edge:linear-gradient(135deg,rgb(14_10_8/0.03),rgb(14_10_8/0.16))]',
      }}
      name="Marigold"
      href={MARIGOLD}
      text="The open-source design system behind the next iteration of Reservix's products. We provide guidelines, accessible patterns and AI tools, so everyone can build good screens, no deep design experience needed."
      action="Visit marigold-ui.io"
    />
  </section>
);

const LabList = () => (
  <section className="grid gap-10">
    <Label>Lab</Label>
    <ul className="grid gap-14 sm:gap-20">
      {LAB_ENTRIES.map(entry => (
        <Entry
          as="li"
          key={entry.slug}
          icon={{ src: entry.icon, pixelated: true }}
          name={entry.title}
          href={labUrl(entry)}
          text={entry.blurb}
          action={`Play ${entry.title}`}
        />
      ))}
    </ul>
  </section>
);

export const HomePage = ({ period }: { period: Light }) => (
  <>
    <River period={period} />
    <div className="grid gap-26 sm:gap-38">
      <div className="grid gap-20 sm:gap-24">
        <NotesList />
      </div>
      <CurrentWork />
      <LabList />
    </div>
  </>
);
