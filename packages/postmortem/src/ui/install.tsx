'use client';

import {
  Actions,
  Content,
  Dialog,
  Legend,
  Picker,
  PickerItem,
  Text,
  Title,
} from '@sebald/blip-ui';

import { type InstallHint, installHint } from '../lib/install';
import { HUGS_ROWS } from './dialog-size';

const INSTALLED = '(display-mode: standalone), (display-mode: fullscreen)';

/** How to install the game here; null once it is, and on a page that is no app */
export const installHintNow = (): InstallHint | null =>
  document.querySelector('link[rel=manifest]') === null ||
  window.matchMedia(INSTALLED).matches
    ? null
    : installHint({
        userAgent: navigator.userAgent,
        touchPoints: navigator.maxTouchPoints,
      });

export const Install = ({
  hint,
  onClose,
}: {
  hint: InstallHint;
  onClose: () => void;
}) => (
  <Dialog open onOpenChange={open => !open && onClose()} className={HUGS_ROWS}>
    <Title>{hint.label}</Title>
    <Content>
      {hint.steps.map(step => (
        <Text key={step}>{step}</Text>
      ))}
    </Content>
    <Actions>
      <Picker>
        <PickerItem id="close" variant="back" onSelect={onClose}>
          Close
        </PickerItem>
      </Picker>
    </Actions>
    <Legend keys={[['Esc', 'close']]} touch="Tap Close" />
  </Dialog>
);
