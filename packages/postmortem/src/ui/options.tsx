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
  useInputKind,
  useSound,
} from '@sebald/blip-ui';

import {
  setShowNames,
  setTakenDots,
  useShowNames,
  useTakenDots,
} from './switches';

const SWITCH = ['Off', 'On'];

/** Sound, music, names and dots on the board, and fullscreen; motion follows the system's setting */
export const Options = ({ onClose }: { onClose: () => void }) => {
  const { settings: sound, setSettings } = useSound();
  const full = useFullscreen();
  const keys = useInputKind() !== 'touch';
  const names = useShowNames();
  const dots = useTakenDots();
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
          {switchFor(
            'sound',
            'Sound',
            keys ? 'M mutes everything, anywhere.' : undefined,
          )}
          {switchFor('music', 'Music')}
          <PickerSetting
            id="names"
            value={names ? 'On' : 'Off'}
            values={SWITCH}
            note={`A name under every placed figure.${keys ? ' L on the board.' : ''}`}
            onSelect={() => setShowNames(!names)}
            onStep={() => setShowNames(!names)}
          >
            Names on the board
          </PickerSetting>
          <PickerSetting
            id="dots"
            value={dots ? 'On' : 'Off'}
            values={SWITCH}
            note="A pattern on rows and columns someone holds."
            onSelect={() => setTakenDots(!dots)}
            onStep={() => setTakenDots(!dots)}
          >
            Dots on taken cells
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
