import {
  CheckCircleIcon,
  InfoIcon,
  NoteIcon,
  WarningIcon,
  WarningOctagonIcon,
} from '@phosphor-icons/react/ssr';
import type { PropsWithChildren, ReactNode } from 'react';

import type { VariantProps } from '@/lib/styles.utils';
import { cva } from '@/lib/styles.utils';
import { styles as card } from '@/ui/card';

const styles = {
  root: cva({
    base: ['flex gap-3.5', 'text-sm leading-relaxed'],
  }),
  // As tall as a capital letter, so the icon is centred on the first line,
  // whose text is trimmed to its cap height
  icon: cva({
    base: ['flex h-[1cap] shrink-0 items-center'],
    variants: {
      variant: {
        note: 'text-mist-400',
        info: 'text-info',
        warning: 'text-highlight',
        success: 'text-success',
        danger: 'text-danger',
      },
    },
    defaultVariants: {
      variant: 'note',
    },
  }),
  content: cva({ base: ['grid min-w-0 gap-4'] }),
  title: cva({ base: ['block font-semibold text-accent-foreground'] }),
};

type Variant = NonNullable<VariantProps<typeof styles.icon>['variant']>;

const ICON = {
  note: NoteIcon,
  info: InfoIcon,
  warning: WarningIcon,
  success: CheckCircleIcon,
  danger: WarningOctagonIcon,
} satisfies Record<Variant, unknown>;

// The variant is otherwise only conveyed by the icon. A note needs no label,
// its role already says it
const VARIANT_LABEL = {
  note: null,
  info: 'Info',
  warning: 'Warning',
  success: 'Success',
  danger: 'Danger',
} satisfies Record<Variant, string | null>;

export interface CalloutProps extends PropsWithChildren {
  variant?: Variant;
  title?: ReactNode;
  className?: string;
}

export const Callout = ({
  children,
  variant = 'note',
  title,
  className,
}: CalloutProps) => {
  const Icon = ICON[variant];
  const label = VARIANT_LABEL[variant];
  const prefix = label && title !== label && (
    <span className="sr-only">{label}: </span>
  );

  return (
    <div
      role="note"
      className={card({
        variant: 'flat',
        className: styles.root({ className }),
      })}
    >
      <span aria-hidden className={styles.icon({ variant })}>
        <Icon size={20} weight="bold" />
      </span>
      <div className={styles.content()}>
        {title ? (
          <strong className={styles.title()}>
            {prefix}
            {title}
          </strong>
        ) : (
          prefix
        )}
        <div className="[&>p+p]:mt-4">{children}</div>
      </div>
    </div>
  );
};
