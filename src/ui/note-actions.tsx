'use client';

import { DotsThreeVerticalIcon } from '@phosphor-icons/react/ssr';
import type { ComponentType, KeyboardEvent, MouseEvent } from 'react';
import { useState } from 'react';

import { Button } from '@/ui/button';

import type { NoteActionsMenuProps, OpenedBy } from './note-actions-menu';

const loadMenu = () => import('./note-actions-menu');

const preload = () => {
  loadMenu().catch(() => {});
};

/**
 * A note's menu. Positioning and keyboard handling make the menu the largest
 * script of a note, and few readers open it, so it loads when the pointer or
 * the focus reaches the button and takes the button's place on a press.
 */
export const NoteActions = (props: Omit<NoteActionsMenuProps, 'openedBy'>) => {
  const [openedBy, setOpenedBy] = useState<OpenedBy>('pointer');
  const [Menu, setMenu] = useState<ComponentType<NoteActionsMenuProps>>();

  if (Menu) return <Menu {...props} openedBy={openedBy} />;

  // The button stays until the menu is there, so the focus isn't lost while
  // it loads
  const open = (by: OpenedBy) => {
    const focused = document.activeElement;
    setOpenedBy(by);
    loadMenu().then(
      module => {
        // A slow menu must not pull back a reader who has moved on
        if (document.activeElement === focused)
          setMenu(() => module.NoteActionsMenu);
      },
      () => {},
    );
  };

  // A click made by Enter or Space counts no presses
  const handleClick = (event: MouseEvent) =>
    open(event.detail === 0 ? 'Enter' : 'pointer');

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    open(event.key);
  };

  return (
    <Button
      variant="icon"
      aria-label={props.label}
      aria-haspopup="menu"
      aria-expanded={false}
      onPointerEnter={preload}
      onFocus={preload}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <DotsThreeVerticalIcon weight="bold" aria-hidden />
    </Button>
  );
};
