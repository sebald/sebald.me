import { LAB_ENTRIES, labUrl } from '@/lib/lab';
import { notesSource, sortByDate } from '@/lib/source';
import { AppIcon, type AppIconProps } from '@/ui/app-icon';
import { Headline } from '@/ui/headline';
import { Link } from '@/ui/link';
import { PixelHotspots } from '@/ui/pixel-hotspots';
import { Text } from '@/ui/text';

import { discoveries } from './_river/discoveries';
import { Landscape } from './_river/landscape';
import styles from './_river/river.module.css';

const River = () => (
  <header className={styles.hero}>
    <Landscape />
    <div className={styles.identity}>
      <Headline
        as="h1"
        level="1"
        className="text-2xl tracking-tight text-mist-50 lg:text-3xl xl:text-4xl"
      >
        Sebastian Sebald
      </Headline>
      <Text className="text-sm text-mist-200 xl:text-base">
        Software Architect at Reservix, Freiburg
      </Text>
    </div>
    <div className={styles.targets} aria-hidden="true">
      <PixelHotspots hotspots={discoveries} />
    </div>
  </header>
);

const formatDate = (date: Date | string) =>
  new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

const Label = ({ children }: { children: string }) => (
  <Headline
    level="3"
    className="text-[0.8125rem] font-medium tracking-[0.08em] text-muted-foreground uppercase md:text-xs"
  >
    {children}
  </Headline>
);

const NotesList = () => {
  const notes = sortByDate(notesSource.getPages());

  return (
    <section className="grid gap-10">
      <Label>Notes</Label>
      <ul className="grid gap-14 sm:gap-20">
        {notes.map(note => (
          <li key={note.url} className="relative grid gap-2">
            {note.data.date && (
              <Text variant="muted" size="caption" as="span">
                <time dateTime={String(note.data.date)}>
                  {formatDate(note.data.date)}
                </time>
              </Text>
            )}
            <Link href={note.url} variant="stretched">
              <Headline level="2" as="h2">
                {note.data.title}
              </Headline>
            </Link>
            <Text>{note.data.description}</Text>
          </li>
        ))}
      </ul>
    </section>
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

const HomePage = () => (
  <>
    <River />
    <div className="grid gap-26 sm:gap-38">
      <NotesList />
      <CurrentWork />
      <LabList />
    </div>
  </>
);

export default HomePage;
