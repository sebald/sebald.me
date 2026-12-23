'use client';

import { MarkdownLogoIcon } from '@phosphor-icons/react/ssr';
import { useEffect, useRef } from 'react';

import { ActionMenu, ActionMenuItem, CopyLinkItem } from '@/ui/action-menu';

export interface NoteActionsMenuProps {
  label: string;
  markdown: string;
  keyboard: boolean;
}

/** Mounted by the press that asked for it, so it opens at once */
export const NoteActionsMenu = ({
  label,
  markdown,
  keyboard,
}: NoteActionsMenuProps) => {
  const trigger = useRef<HTMLButtonElement>(null);
  const pressed = useRef(false);

  // The menu only starts on its first item when its own trigger was pressed
  // by a key, so that press is repeated. Once: strict mode runs effects
  // twice, and the second press would close it again
  useEffect(() => {
    if (!keyboard || pressed.current) return;
    pressed.current = true;
    trigger.current?.focus();
    trigger.current?.click();
  }, [keyboard]);

  return (
    <ActionMenu label={label} defaultOpen={!keyboard} triggerRef={trigger}>
      <CopyLinkItem />
      <ActionMenuItem href={markdown} event="View Markdown">
        <MarkdownLogoIcon weight="bold" aria-hidden />
        View as markdown
      </ActionMenuItem>
    </ActionMenu>
  );
};
