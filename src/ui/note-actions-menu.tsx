'use client';

import { MarkdownLogoIcon } from '@phosphor-icons/react/ssr';
import { useEffect, useRef } from 'react';

import { ActionMenu, ActionMenuItem, CopyLinkItem } from '@/ui/action-menu';

export type OpenedBy = 'pointer' | 'Enter' | 'ArrowDown' | 'ArrowUp';

export interface NoteActionsMenuProps {
  label: string;
  markdown: string;
  openedBy: OpenedBy;
}

/** Mounted by the press that asked for it, so it opens at once */
export const NoteActionsMenu = ({
  label,
  markdown,
  openedBy,
}: NoteActionsMenuProps) => {
  const trigger = useRef<HTMLButtonElement>(null);
  const pressed = useRef(false);

  // The menu only starts on its first item (the last for ArrowUp) when its
  // own trigger was pressed by a key, so that press is repeated. Once: strict mode runs effects
  // twice, and the second press would close it again
  useEffect(() => {
    if (openedBy === 'pointer' || pressed.current) return;
    pressed.current = true;
    trigger.current?.focus();
    if (openedBy === 'Enter') trigger.current?.click();
    else
      trigger.current?.dispatchEvent(
        new KeyboardEvent('keydown', { key: openedBy, bubbles: true }),
      );
  }, [openedBy]);

  return (
    <ActionMenu
      label={label}
      defaultOpen={openedBy === 'pointer'}
      triggerRef={trigger}
    >
      <CopyLinkItem />
      <ActionMenuItem href={markdown} event="View Markdown">
        <MarkdownLogoIcon weight="bold" aria-hidden />
        View as markdown
      </ActionMenuItem>
    </ActionMenu>
  );
};
