'use client';

import { Confirm } from '@sebald/blip-ui';
import { useEffect, useRef, useState } from 'react';

import { inAppBrowser, installAsk } from '../lib/install';
import { readJson, writeJson } from '../lib/storage';
import { HUGS_ROWS } from './dialog-size';
import { SKIP_AFTER_MS } from './ending';
import { Install, installHintNow } from './install';
import { canPromptInstall, promptInstall } from './install-prompt';
import { swallowSecondTap } from './second-tap';

/**
 * Beside the save, not in it: an older build drops what it does not know
 * from a save it writes, and Erase save must not bring the question back
 */
const ASKED_KEY = 'postmortem:install-asked';

const wasAsked = () => readJson(ASKED_KEY, raw => raw !== null, false);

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
