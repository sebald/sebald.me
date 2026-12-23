'use client';

import { DotsThreeVerticalIcon } from '@phosphor-icons/react/ssr';
import type { ComponentType, MouseEvent } from 'react';
import { useState } from 'react';

import { Button } from '@/ui/button';

import type { NoteActionsMenuProps } from './note-actions-menu';

const loadMenu = () => import('./note-actions-menu');

const preload = () => {
  loadMenu().catch(() => {});
};

/**
 * A note's menu. Positioning and keyboard handling make the menu the largest
 * script of a note, and few readers open it, so it loads when the pointer or
 * the focus reaches the button and takes the button's place on a press.
 */
export const NoteActions = (props: Omit<NoteActionsMenuProps, 'keyboard'>) => {
  const [keyboard, setKeyboard] = useState(false);
  const [Menu, setMenu] = useState<ComponentType<NoteActionsMenuProps>>();

  if (Menu) return <Menu {...props} keyboard={keyboard} />;

  // The button stays until the menu is there, so the focus isn't lost while
  // it loads
  const open = (event: MouseEvent) => {
    // A click made by Enter or Space counts no presses
    setKeyboard(event.detail === 0);
    loadMenu().then(
      module => setMenu(() => module.NoteActionsMenu),
      () => {},
    );
  };

  return (
    <Button
      variant="icon"
      aria-label={props.label}
      aria-haspopup="menu"
      aria-expanded={false}
      onPointerEnter={preload}
      onFocus={preload}
      onClick={open}
    >
      <DotsThreeVerticalIcon weight="bold" aria-hidden />
    </Button>
  );
};
