import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChatCircleIcon,
} from '@phosphor-icons/react/ssr';
import type { ReactNode } from 'react';

import { socialLinks } from '@/app.config';
import type { VariantProps } from '@/lib/styles.utils';
import { cva } from '@/lib/styles.utils';
import { Link } from '@/ui/link';
import { Text } from '@/ui/text';

const styles = {
  root: cva({
    base: ['grid gap-16 pt-16 sm:gap-20'],
  }),
  reply: cva({
    // The padding only gives the focus ring room, the margin takes it back
    base: ['group -m-2 flex items-center gap-5 rounded-xl p-2'],
  }),
  bubble: cva({
    base: [
      'grid shrink-0 place-items-center rounded-full',
      'transition-colors duration-150 group-hover:text-mist-50',
    ],
    variants: {
      variant: {
        default: [
          'size-11 bg-mist-800 text-mist-400 [&_svg]:size-4.5',
          'group-hover:bg-mist-500/50',
        ],
        prominent: [
          'size-14 bg-mist-500/50 text-mist-50 [&_svg]:size-6',
          'group-hover:bg-mist-500/75',
        ],
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }),
  nav: cva({
    base: ['grid gap-6 sm:grid-cols-2'],
  }),
  neighbour: cva({
    base: ['group mx-0 flex items-center gap-4 rounded-xl'],
    variants: {
      direction: {
        older: '',
        newer: 'justify-end text-right sm:col-start-2',
      },
    },
  }),
  title: cva({
    base: [
      'text-sm font-medium text-foreground',
      'transition-colors duration-150 group-hover:text-accent-foreground',
    ],
  }),
};

interface BubbleProps extends VariantProps<typeof styles.bubble> {
  children: ReactNode;
}

const Bubble = ({ variant, children }: BubbleProps) => (
  <span aria-hidden className={styles.bubble({ variant })}>
    {children}
  </span>
);

const Reply = ({ linkedin }: { linkedin?: string }) => (
  <Link
    href={linkedin ?? socialLinks.linkedin}
    target="_blank"
    variant="plain"
    className={styles.reply()}
  >
    <Bubble variant="prominent">
      <ChatCircleIcon />
    </Bubble>
    <span className="grid gap-3.5">
      <Text as="span" variant="accent" className="font-semibold">
        Thanks for reading
      </Text>
      <Text as="span" className="flex flex-wrap gap-x-[1ch] gap-y-3.5">
        <span>If this sparked a thought, I’d like to hear it.</span>
        <span className="font-medium whitespace-nowrap text-link underline decoration-link/15 underline-offset-3 transition-colors duration-150 group-hover:decoration-link/75">
          {linkedin ? 'Reply on LinkedIn' : 'Write me on LinkedIn'}
        </span>
      </Text>
    </span>
  </Link>
);

interface NoteLink {
  url: string;
  title: string;
}

interface NeighbourProps {
  note: NoteLink;
  direction: 'older' | 'newer';
}

const Neighbour = ({ note, direction }: NeighbourProps) => {
  const label = (
    <span
      className={
        direction === 'older'
          ? 'grid gap-2 text-balance'
          : 'grid justify-items-end gap-2 text-balance'
      }
    >
      <Text variant="muted" size="caption" as="span">
        {direction === 'older' ? 'Previous' : 'Next'}
      </Text>
      <span className={styles.title()}>{note.title}</span>
    </span>
  );

  return (
    <Link
      href={note.url}
      variant="plain"
      className={styles.neighbour({ direction })}
    >
      {direction === 'older' ? (
        <>
          <Bubble>
            <ArrowLeftIcon />
          </Bubble>
          {label}
        </>
      ) : (
        <>
          {label}
          <Bubble>
            <ArrowRightIcon />
          </Bubble>
        </>
      )}
    </Link>
  );
};

interface NoteEndProps {
  linkedin?: string;
  newer?: NoteLink;
  older?: NoteLink;
  className?: string;
}

export const NoteEnd = ({
  linkedin,
  newer,
  older,
  className,
}: NoteEndProps) => (
  <div className={styles.root({ className })}>
    <Reply linkedin={linkedin} />
    {(older || newer) && (
      <nav aria-label="More notes" className={styles.nav()}>
        {older && <Neighbour note={older} direction="older" />}
        {newer && <Neighbour note={newer} direction="newer" />}
      </nav>
    )}
  </div>
);
