'use client';

import { Confirm } from '@sebald/blip-ui';
import { useEffect, useRef, useState } from 'react';

import { inAppBrowser, installAsk } from '../lib/install';
import { readJson, writeJson } from '../lib/storage';
import { HUGS_ROWS } from './dialog-size';
import { SKIP_AFTER_MS } from './ending';
import { Install, installHintNow } from './install';
import { canPromptInstall, promptInstall } from './install-prompt';

/**
 * Beside the save, not in it: an older build drops what it does not know
 * from a save it writes, and Erase save must not bring the question back
 */
const ASKED_KEY = 'postmortem:install-asked';

const wasAsked = () => readJson(ASKED_KEY, raw => raw !== null, false);

/**
 * A press that begins this long after a window of the question closes is still
 * the second of a double tap: they were tried up to 400 ms apart, and nobody
 * has read the screen underneath by then
 */
const SECOND_TAP_MS = 500;

/**
 * The window is gone with the first tap, so the second would press what was
 * under it (Start, on a phone). That press is kept back whole, however long
 * the finger rests, its click included; one that begins later is let through
 * and ends this. Keys are left alone: their clicks have no `detail`. On the
 * window, so nothing below hears it
 */
const swallowSecondTap = () => {
  const done = new AbortController();
  const stop = () => done.abort();
  const until = performance.now() + SECOND_TAP_MS;
  let timer = setTimeout(stop, SECOND_TAP_MS);
  const swallow = (event: Event) => {
    if (event.type === 'pointerdown') {
      if (event.timeStamp >= until) return stop();
      // The finger may rest longer than the time: its lifting starts the clock again
      clearTimeout(timer);
    }
    if (event.type === 'pointerup' || event.type === 'pointercancel') {
      clearTimeout(timer);
      // The click comes after the finger is up
      timer = setTimeout(stop, SECOND_TAP_MS);
    }
    if (event instanceof MouseEvent && event.type === 'click' && !event.detail)
      return;
    event.stopPropagation();
    // Keeps the focus where the answer left it
    if (event.type === 'mousedown' || event.type === 'click')
      event.preventDefault();
  };
  for (const type of [
    'pointerdown',
    'pointerup',
    'pointercancel',
    'mousedown',
    'mouseup',
    'touchstart',
    'touchend',
    'click',
  ])
    window.addEventListener(type, swallow, {
      capture: true,
      signal: done.signal,
    });
};

/**
 * Whether the player wants the game as an app: once ever, and nothing for one
 * who was asked, has it installed or plays inside another app. Shown is
 * asked, so a reload is an answer
 */
export const InstallAsk = ({ onDone }: { onDone: () => void }) => {
  const [hint] = useState(() =>
    wasAsked() || inAppBrowser(navigator.userAgent) ? null : installHintNow(),
  );
  const [ask] = useState(() => hint && installAsk(hint, canPromptInstall()));
  const [steps, setSteps] = useState(false);
  const shownAt = useRef(Infinity);
  useEffect(() => {
    if (!hint) return;
    shownAt.current = performance.now();
    writeJson(ASKED_KEY, true);
  }, [hint]);
  if (!hint || !ask) return null;
  // A double tap on the way here must not answer
  const isMeant = () => performance.now() - shownAt.current > SKIP_AFTER_MS;
  if (steps)
    return (
      <Install
        hint={hint}
        onClose={() => {
          swallowSecondTap();
          onDone();
        }}
      />
    );
  return (
    <Confirm
      className={HUGS_ROWS}
      title={ask.title}
      confirm={ask.yes}
      cancel={ask.no}
      onCancel={() => {
        if (!isMeant()) return;
        swallowSecondTap();
        onDone();
      }}
      onConfirm={() => {
        if (!isMeant()) return;
        swallowSecondTap();
        if (promptInstall()) onDone();
        else setSteps(true);
      }}
    >
      {ask.text}
    </Confirm>
  );
};
