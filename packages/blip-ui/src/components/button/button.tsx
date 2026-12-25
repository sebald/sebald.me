'use client';

import { type ButtonHTMLAttributes, useContext } from 'react';

import { CORNERS, rounded } from '../../foundations/corners';
import { PartsContext } from '../parts/parts';
import { button } from './button.styles';

const INK = { clipPath: rounded(CORNERS[0], '--b-px') };
const FACE = { clipPath: rounded(CORNERS[1], '--b-px') };

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * The action's weight: `primary` for the one action a screen is for,
   * `secondary` beside it, `destructive` for what can't be undone
   * @default 'primary'
   */
  variant?: 'primary' | 'secondary' | 'destructive';
  /**
   * `default` is a thumb's height (44 CSS pixels); `small` only where a
   * pointer aims
   * @default 'default'
   */
  size?: 'default' | 'small';
  /**
   * `key` is the boxed key; `word` its word alone, with the cursor. Left
   * out it is `key`, and `word` inside a window or a speech bubble, which
   * tells it; set it
   * only to override that
   * @default 'key'
   */
  look?: 'key' | 'word';
}

/**
 * A button, for the actions a screen offers outside its menus. By default
 * a key with stepped corners like the windows'; among a window's choices
 * (its `Actions`, a form's buttons) it is the word alone, as a menu row
 * is, which the window tells it (`PartsContext`); `look` overrides. In a
 * `SpeechBubble` it is an underlined word in ink.
 * `primary` for the main action, `secondary` beside it and `destructive`
 * for what can't be undone. Focused, the menus' cursor points at it from
 * the left. Sized in the stage's pixel (`--px`), never finer than 3 CSS
 * pixels.
 */
export const Button = ({
  variant,
  size,
  look,
  className,
  children,
  ...props
}: ButtonProps) => {
  const parts = useContext(PartsContext);
  const shown = look ?? (parts?.choices ? 'word' : 'key');
  const ground = parts?.ground;
  return (
    <button
      type="button"
      data-slot="button"
      className={button.root({
        variant,
        size,
        look: shown,
        ground,
        className,
      })}
      {...props}
    >
      {/* The focus cursor, left of the button; the ink and the key in spans
          below it, so the button itself is not clipped and the cursor shows */}
      <span
        aria-hidden
        data-slot="cursor"
        className={button.cursor({ look: shown, ground })}
      />
      {shown === 'word' ? (
        <span data-cursor-target className={button.word({ variant, ground })}>
          {children}
        </span>
      ) : (
        <span className={button.ink()} style={INK}>
          <span data-cursor-target className={button.face()} style={FACE}>
            {children}
          </span>
        </span>
      )}
    </button>
  );
};
