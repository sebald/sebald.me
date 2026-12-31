'use client';

import {
  Confirm,
  Legend,
  Picker,
  PickerItem,
  PickerSetting,
  Text,
  Window,
  useSound,
} from '@sebald/blip-ui';

import { FullscreenSetting } from './fullscreen-setting';

export type PauseState = 'off' | 'menu' | 'leave';

interface PauseOverlayProps {
  pause: PauseState;
  tall: boolean;
  decided: boolean;
  onResume: () => void;
  onAskLeave: () => void;
  onCancelLeave: () => void;
  onLeave: () => void;
  onBack: () => void;
}

export const PauseOverlay = ({
  pause,
  tall,
  decided,
  onResume,
  onAskLeave,
  onCancelLeave,
  onLeave,
  onBack,
}: PauseOverlayProps) => {
  const { settings: sound, toggle: toggleSound } = useSound();

  if (pause === 'leave') {
    return (
      <Confirm
        title="Leave the duel?"
        confirm="Leave"
        onCancel={onCancelLeave}
        onConfirm={onLeave}
      >
        Back to the roster. The duel counts as neither a win nor a loss.
      </Confirm>
    );
  }

  if (pause !== 'menu') return null;

  return (
    <div className="absolute inset-x-0 top-0 bottom-(--bui-bar) flex items-center justify-center bg-(--pb-bg)/80">
      <Window className="w-[60%]">
        <Text className="mb-[calc(var(--px)*3)] text-center">Paused</Text>
        <Picker label="Pause">
          <PickerItem id="resume" onSelect={onResume}>
            Resume
          </PickerItem>
          <PickerSetting
            id="sound"
            value={sound.music || sound.sound ? 'On' : 'Off'}
            values={['Off', 'On']}
            onSelect={toggleSound}
            onStep={toggleSound}
          >
            Sound
          </PickerSetting>
          {/* Held upright the bar below has the switch, and the row no room */}
          {!tall && <FullscreenSetting />}
          <PickerItem
            id="back"
            onSelect={() => (decided ? onBack() : onAskLeave())}
          >
            Back to the roster
          </PickerItem>
        </Picker>
        <Legend keys={[['Esc', 'resume']]} touch="Tap Resume" />
      </Window>
    </div>
  );
};
