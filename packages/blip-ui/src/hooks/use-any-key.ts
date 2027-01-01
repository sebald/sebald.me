'use client';

import { useEffect, useEffectEvent, useRef } from 'react';

import { focusTakes, useOnTop } from './key-layer';

const MODIFIERS = new Set([
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'Tab',
]);

/**
 * Now, on the clock events are stamped with; `performance.now()` is
 * another one where a test holds the time
 */
export const eventNow = () => new Event('now').timeStamp;

/**
 * Hears every key and tap on its layer, with the time the press started:
 * a held key's repeats and a tap's click belong to the press that went
 * down earlier. So a part can leave alone the press that brought up what
 * the next one takes away. Not by a timer: a browser may deliver the next
 * press before a timer that was due earlier, and it would be lost.
 *
 * `onPress` returns whether it used the press. One that started before
 * this listened is not told of. With `alongside` it hears the keys the
 * focused element handles itself too (a grid's arrows) and leaves them to
 * it: for what goes with any press, not for what a press does.
 */
export const usePresses = (
  onPress: (started: number, event: KeyboardEvent | MouseEvent) => boolean,
  active = true,
  { alongside = false } = {},
) => {
  const onTop = useOnTop();
  // The latest callback, without listening anew on a render
  const press = useEffectEvent(onPress);
  useEffect(() => {
    if (!active) return;
    const keys = new Map<string, number>();
    let pointer: number | undefined;
    // The key whose press may still make a click of its own on a button
    let clicking: { started: number | undefined } | null = null;
    const clickMayFollow = (key: string) => {
      const mine = { started: keys.get(key) };
      clicking = mine;
      setTimeout(() => {
        if (clicking === mine) clicking = null;
      });
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const { key } = event;
      if (!event.repeat) keys.set(key, event.timeStamp);
      clickMayFollow(key);
      const started = keys.get(key);
      if (started === undefined || MODIFIERS.has(key)) return;
      const isTaken = focusTakes(event);
      if (!onTop() || (isTaken && !alongside)) return;
      if (press(started, event) && !isTaken) event.preventDefault();
    };
    const onKeyUp = ({ key }: KeyboardEvent) => {
      clickMayFollow(key);
      keys.delete(key);
    };
    const onPointerDown = (event: PointerEvent) => {
      pointer = event.timeStamp;
    };
    const onClick = (event: MouseEvent) => {
      // No pointer made it: a key did, or assistive technology, whose
      // click is the whole press
      const byKey = clicking ? clicking.started : event.timeStamp;
      const started = event.detail === 0 ? byKey : pointer;
      pointer = undefined;
      if (started !== undefined && onTop()) press(started, event);
    };
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('click', onClick);
    };
  }, [active, onTop, alongside]);
};

/**
 * Any key or a tap, for "press start", "tap to continue" and leaving a
 * demo. `onPress` receives the triggering `KeyboardEvent` or `MouseEvent`.
 * A tap counts on its click, not its press: whatever opens under
 * the finger would take the rest of it. The press that opened the screen
 * does not count too, however long it is held, and it hears only on its
 * layer (a dialog over it takes the presses). Plays nothing: what it does
 * decides how it sounds.
 */
export const useAnyKey = (
  onPress: (event: KeyboardEvent | MouseEvent) => void,
  active = true,
) => {
  const since = useRef(Infinity);
  useEffect(() => {
    if (active) since.current = eventNow();
  }, [active]);
  usePresses((started, event) => {
    if (started <= since.current) return false;
    onPress(event);
    return true;
  }, active);
};
