import { ArrowUpRightIcon, PlayIcon } from '@phosphor-icons/react/ssr';

import { LAB_ENTRIES, labUrl } from '@/lib/lab';
import { notesSource, sortByDate } from '@/lib/source';
import { AppIcon, type AppIconProps } from '@/ui/app-icon';
import { Headline } from '@/ui/headline';
import { Link } from '@/ui/link';
import { TimeLogo } from '@/ui/logo-time';
import { Text } from '@/ui/text';

// Set apart from the notes by size and brightness alone: the name outranks
// every note title, the intro is brighter than the note descriptions
const Intro = () => (
  // The logo holds its own column from tablet up and sits above on phones
  <header className="flex flex-col gap-8 sm:flex-row sm:items-start sm:gap-8">
    <TimeLogo size={82} />
    <div className="grid gap-8">
      <div className="grid gap-2">
        <Headline
          level="1"
          as="h1"
          className="text-3xl tracking-tight text-mist-50 sm:text-4xl"
        >
          Sebastian Sebald
        </Headline>
        <Text variant="muted">Software Architect at Reservix, Freiburg</Text>
      </div>
      <Text className="text-accent-foreground">
        I work on software that has grown for over two decades, and lead the
        effort to reshape it around the people who use it every day. Most days
        that means bringing people together, the other days code or design.
      </Text>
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

// The text column starts where the intro's does: its 82px logo and 32px gap
// are the icon's 96px and 18px. On phones the text runs under the icon.
// The title's link covers the whole entry, the icon included. The line under
// the text only shows that it can be pressed, so screen readers skip it
const Entry = ({
  as: As = 'div',
  icon,
  name,
  href,
  text,
  action,
  actionIcon,
}: {
  as?: 'div' | 'li';
  icon: AppIconProps;
  name: string;
  href: string;
  text: string;
  action: string;
  actionIcon: React.ReactNode;
}) => (
  <As className="group/entry relative grid grid-cols-[auto_1fr] items-center gap-4 sm:grid-cols-[6rem_1fr] sm:grid-rows-[auto_1fr] sm:items-start sm:gap-x-4.5 sm:gap-y-3">
    <div className="sm:row-span-2">
      <AppIcon {...icon} />
    </div>
    <Link
      href={href}
      variant="stretched"
      className="w-fit after:-inset-3 after:rounded-2xl"
    >
      <Headline level="2" as="h2">
        {name}
      </Headline>
    </Link>
    <div className="col-span-2 grid gap-2 sm:col-span-1 sm:col-start-2">
      <Text className="text-pretty">{text}</Text>
      <div aria-hidden>
        <Text
          as="div"
          variant="muted"
          size="caption"
          className="flex min-h-6 items-center gap-1.5 transition-colors duration-150 group-has-[a:hover]/entry:text-link"
        >
          {actionIcon}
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
        // The panel's white light vanishes on a ground this light
        className:
          '[--ui-panel-edge:linear-gradient(135deg,rgb(14_10_8/0.03),rgb(14_10_8/0.16))]',
      }}
      name="Marigold"
      href={MARIGOLD}
      text="Reservix's open-source design system and the foundation for the next iteration of our products. We provide guidelines, accessible patterns and AI tools, so anyone can build good screens without deep design experience."
      action="Visit marigold-ui.io"
      actionIcon={<ArrowUpRightIcon weight="bold" />}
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
          actionIcon={<PlayIcon weight="fill" />}
        />
      ))}
    </ul>
  </section>
);

const HomePage = () => (
  <div className="grid gap-20 pt-10 sm:gap-32 md:pt-32">
    <Intro />
    <div className="grid gap-26 sm:gap-38">
      <NotesList />
      <CurrentWork />
      <LabList />
    </div>
  </div>
);

export default HomePage;
