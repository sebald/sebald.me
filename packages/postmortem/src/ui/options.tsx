'use client';

import {
  Actions,
  Dialog,
  Legend,
  Picker,
  PickerGroup,
  PickerItem,
  PickerSetting,
  Title,
  canFullscreen,
  toggleFullscreen,
  useFullscreen,
} from '@sebald/blip-ui';

import {
  type SoundSettings,
  setSoundSettings,
  useSoundSettings,
} from './sound';

const SWITCH = ['Off', 'On'];

/** Sound, music and fullscreen; motion follows the system's setting */
export const Options = ({ onClose }: { onClose: () => void }) => {
  const sound = useSoundSettings();
  const full = useFullscreen();
  const flip = (key: keyof SoundSettings) =>
    setSoundSettings({ ...sound, [key]: !sound[key] });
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
