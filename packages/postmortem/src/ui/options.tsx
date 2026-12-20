'use client';

import {
  Actions,
  Dialog,
  Legend,
  Picker,
  PickerGroup,
  PickerItem,
  PickerSetting,
  type SoundSettings,
  Title,
  canFullscreen,
  toggleFullscreen,
  useFullscreen,
  useSound,
} from '@sebald/blip-ui';

import { setShowNames, useShowNames } from './names';

const SWITCH = ['Off', 'On'];

/** Sound, music, names on the board and fullscreen; motion follows the system's setting */
export const Options = ({ onClose }: { onClose: () => void }) => {
  const { settings: sound, setSettings } = useSound();
  const full = useFullscreen();
  const names = useShowNames();
  const flip = (key: keyof SoundSettings) =>
    setSettings({ ...sound, [key]: !sound[key] });
  const switchFor = (
    key: keyof SoundSettings,
    label: string,
    note?: string,
  ) => (
    <PickerSetting
      id={key}
      value={sound[key] ? 'On' : 'Off'}
      values={SWITCH}
      note={note}
      onSelect={() => flip(key)}
      onStep={() => flip(key)}
    >
      {label}
    </PickerSetting>
  );
  return (
    <Dialog open onOpenChange={open => !open && onClose()}>
      <Title>Options</Title>
      <Actions>
        <Picker>
          {switchFor('sound', 'Sound', 'M mutes everything, anywhere.')}
          {switchFor('music', 'Music')}
          <PickerSetting
            id="names"
            value={names ? 'On' : 'Off'}
            values={SWITCH}
            note="A name under every placed figure. L on the board."
            onSelect={() => setShowNames(!names)}
            onStep={() => setShowNames(!names)}
          >
            Names on the board
          </PickerSetting>
          {canFullscreen() && (
            <PickerSetting
              id="fullscreen"
              value={full ? 'On' : 'Off'}
              values={SWITCH}
              onSelect={toggleFullscreen}
              onStep={toggleFullscreen}
            >
              Fullscreen
            </PickerSetting>
          )}
          <PickerGroup>
            <PickerItem id="back" variant="back" onSelect={onClose}>
              Back
            </PickerItem>
          </PickerGroup>
        </Picker>
      </Actions>
      <Legend
        keys={[
          ['↑↓', 'choose'],
          ['Enter', 'change'],
          ['Esc', 'back'],
        ]}
        touch="Tap a line"
      />
    </Dialog>
  );
};
