import { useEffect, useState } from 'react';

import { Confirm } from '../../../components/confirm/confirm';
import { Controls } from '../../../components/controls/controls';
import { Dialog } from '../../../components/dialog/dialog';
import { IconButton } from '../../../components/icon-button/icon-button';
import { Ledger, LedgerRow } from '../../../components/ledger/ledger';
import { Actions, Content, Title } from '../../../components/parts/parts';
import {
  Picker,
  PickerGroup,
  PickerItem,
  PickerSetting,
} from '../../../components/picker/picker';
import { Screen } from '../../../components/screen/screen';
import { Heading, Text } from '../../../components/text/text';
import { Legend } from '../../../components/window/window';
import { useKeys } from '../../../hooks/use-keys';

/** A volume, low to high: a range, which stops at its ends */
const VOLUME = Array.from({ length: 11 }, (_, i) => String(i));
const SPEED = ['Slow', 'Normal', 'Fast'];

/** A step along `values`: a range stops at its ends, a choice goes round */
const step = (
  values: readonly string[],
  value: string,
  by: 1 | -1,
  range: boolean,
) => {
  const next = values.indexOf(value) + by;
  if (range) return values[Math.min(values.length - 1, Math.max(0, next))]!;
  return values[(next + values.length) % values.length]!;
};

const noop = () => {};

export interface PauseMenuProps {
  /** Opens paused: the screen under the pause menu is the camp */
  paused?: boolean;
  /** Opens with the question before leaving up */
  leaving?: boolean;
  /** The game stops its clock here, and its sounds */
  onPause?: () => void;
  /** And carries on from here */
  onResume?: () => void;
  /** The run is over: the game takes the player to its title */
  onLeaveRun?: () => void;
}

/**
 * A pause over a scene, a Dialog: Resume first, the few options a change of
 * which counts at once, the controls, and Leave the run last, which asks
 * before it ends the run. Esc opens it and closes it; for a finger, a
 * Pause button in the corner of the wide stage and on the bar of the tall
 * one (`Controls`). The screen under it, the camp here, hears no key while
 * it is open. Put it on a `Stage`
 */
export function PauseMenu({
  paused = false,
  leaving = false,
  onPause = noop,
  onResume = noop,
  onLeaveRun = noop,
}: PauseMenuProps) {
  const [open, setOpen] = useState(paused);
  const [asking, setAsking] = useState(false);
  // Asked once the pause is up, as it is when a player picks it, so the
  // two dialogs name themselves in turn
  useEffect(() => {
    const timer = setTimeout(() => setAsking(leaving), 50);
    return () => clearTimeout(timer);
  }, [leaving]);
  const [keys, setKeys] = useState(false);
  const [options, setOptions] = useState({
    music: '7',
    sound: '7',
    speed: 'Normal',
  });
  const set = (name: keyof typeof options, value: string) =>
    setOptions(all => ({ ...all, [name]: value }));

  const pause = () => {
    setOpen(true);
    onPause();
  };
  const resume = () => {
    setOpen(false);
    onResume();
  };
  // Esc opens it; once it is open the dialog has the keys, and its Esc is Resume
  // A task later: the dialog it opens must not hear this very Esc and close
  useKeys({ Escape: () => setTimeout(pause) }, !open);

  return (
    <>
      <Screen variant="centered">
        <Heading>Camp</Heading>
        <Text>The fire is low. Nobody is talking.</Text>
      </Screen>
      <Controls>
        <IconButton
          slot="leave"
          icon="pause"
          label="Pause"
          aria-label="Pause (Esc)"
          onClick={pause}
        />
      </Controls>
      <Dialog open={open} onOpenChange={next => (next ? pause() : resume())}>
        <Title>Paused</Title>
        <Actions>
          <Picker>
            <PickerItem id="resume" onSelect={resume}>
              Resume
            </PickerItem>
            <PickerSetting
              id="music"
              value={options.music}
              values={VOLUME}
              first={options.music === '0'}
              last={options.music === '10'}
              onStep={by => set('music', step(VOLUME, options.music, by, true))}
            >
              Music
            </PickerSetting>
            <PickerSetting
              id="sound"
              value={options.sound}
              values={VOLUME}
              first={options.sound === '0'}
              last={options.sound === '10'}
              onStep={by => set('sound', step(VOLUME, options.sound, by, true))}
            >
              Sound
            </PickerSetting>
            <PickerSetting
              id="speed"
              value={options.speed}
              values={SPEED}
              onStep={by => set('speed', step(SPEED, options.speed, by, false))}
            >
              Messages
            </PickerSetting>
            <PickerItem id="controls" onSelect={() => setKeys(true)}>
              Controls
            </PickerItem>
            <PickerGroup>
              <PickerItem id="leave" onSelect={() => setAsking(true)}>
                Leave the run
              </PickerItem>
            </PickerGroup>
          </Picker>
        </Actions>
        <Legend
          keys={[
            ['↑↓', 'choose'],
            ['←→', 'change'],
            ['Esc', 'resume'],
          ]}
          touch="Tap a line"
        />
        {/* Inside the pause, so they nest in it: Esc closes the one on top, never the pause under it */}
        {keys && (
          <Dialog open onOpenChange={() => setKeys(false)}>
            <Title>Controls</Title>
            <Content>
              <Ledger>
                <LedgerRow label="Move">Arrows or WASD</LedgerRow>
                <LedgerRow label="Pick">Enter</LedgerRow>
                <LedgerRow label="Pause">Esc</LedgerRow>
              </Ledger>
            </Content>
            <Actions>
              <Picker>
                <PickerItem
                  id="back"
                  variant="back"
                  onSelect={() => setKeys(false)}
                >
                  Back
                </PickerItem>
              </Picker>
            </Actions>
            <Legend keys={[['Esc', 'back']]} touch="Tap Back" />
          </Dialog>
        )}
        {asking && (
          <Confirm
            title="Leave the run?"
            confirm="Leave the run"
            cancel="Keep playing"
            onConfirm={() => {
              setAsking(false);
              setOpen(false);
              onLeaveRun();
            }}
            onCancel={() => setAsking(false)}
          >
            This ends the run: you lose the three rooms and two items it holds.
          </Confirm>
        )}
      </Dialog>
    </>
  );
}
