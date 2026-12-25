'use client';

import {
  Actions,
  Confirm,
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
import { useState } from 'react';

import { HUGS_ROWS } from './dialog-size';
import { Install, installHintNow } from './install';
import {
  setShowNames,
  setTakenDots,
  setTickOff,
  useShowNames,
  useTakenDots,
  useTickOff,
} from './switches';

const SWITCH = ['Off', 'On'];

export interface OptionsProps {
  onClose: () => void;
  /** Erasing the save; left out over a board, which would be erased too */
  save?: { progress: boolean; onErase: () => void };
  /** Opens the drafts; left out where there are none to play */
  onDrafts?: () => void;
}

/** Sound, music, names, dots and ticks on the board, and fullscreen; motion follows the system's setting */
export const OptionsDialog = ({ onClose, save, onDrafts }: OptionsProps) => {
  const [erasing, setErasing] = useState(false);
  const [install] = useState(installHintNow);
  const [installing, setInstalling] = useState(false);
  const { settings: sound, setSettings } = useSound();
  const full = useFullscreen();
  const keys = useInputKind() !== 'touch';
  const names = useShowNames();
  const dots = useTakenDots();
  const ticks = useTickOff();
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
    <Dialog
      open
      className={HUGS_ROWS}
      onOpenChange={open => !open && onClose()}
    >
      <Title>Options</Title>
      <Actions>
        <Picker active={!erasing && !installing}>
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
            id="ticks"
            value={ticks ? 'On' : 'Off'}
            values={SWITCH}
            note="Most of them, once everyone in them is placed."
            onSelect={() => setTickOff(!ticks)}
            onStep={() => setTickOff(!ticks)}
          >
            Tick off statements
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
          {install && (
            <PickerGroup>
              <PickerItem id="install" onSelect={() => setInstalling(true)}>
                {install.label}
              </PickerItem>
            </PickerGroup>
          )}
          {onDrafts && (
            <PickerGroup>
              <PickerItem
                id="drafts"
                note="For development. They have a save of their own."
                onSelect={onDrafts}
              >
                Draft incidents
              </PickerItem>
            </PickerGroup>
          )}
          {save && (
            <PickerGroup>
              <PickerItem
                id="erase"
                disabled={!save.progress}
                note={
                  save.progress
                    ? 'Deletes all progress. The options stay.'
                    : 'Nothing saved yet.'
                }
                onSelect={() => setErasing(true)}
              >
                Erase save
              </PickerItem>
            </PickerGroup>
          )}
          <PickerGroup>
            <PickerItem id="close" variant="back" onSelect={onClose}>
              Close
            </PickerItem>
          </PickerGroup>
        </Picker>
      </Actions>
      <Legend
        keys={[
          ['↑↓', 'choose'],
          ['Enter', 'change'],
          ['Esc', 'close'],
        ]}
        touch="Tap a line"
      />
      {install && installing && (
        <Install hint={install} onClose={() => setInstalling(false)} />
      )}
      {save && erasing && (
        <Confirm
          className={HUGS_ROWS}
          title="Erase the save?"
          confirm="Erase save"
          onCancel={() => setErasing(false)}
          onConfirm={() => {
            setErasing(false);
            save.onErase();
          }}
        >
          This deletes your resolved incidents, best results and boards in
          progress, for good. The options stay.
        </Confirm>
      )}
    </Dialog>
  );
};
