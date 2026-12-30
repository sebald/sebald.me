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
  Title,
  canFullscreen,
  toggleFullscreen,
  useFullscreen,
  useInputKind,
  usePixels,
  useSound,
} from '@sebald/blip-ui';
import { Fragment, useState } from 'react';

import { HUGS_ROWS } from './dialog-size';
import { Install, installHintNow } from './install';
import { promptInstall } from './install-prompt';
import { SHORT_ROWS } from './stage';
import {
  setShowCanGo,
  setShowNames,
  setTakenDots,
  setTickOff,
  useShowCanGo,
  useShowNames,
  useTakenDots,
  useTickOff,
} from './switches';

const SWITCH = ['Off', 'On'];

/** No higher than the stage: the lines scroll, and the title stays in sight */
const FITS =
  'flex max-h-full flex-col [&_[data-slot=actions]]:flex [&_[data-slot=actions]]:min-h-0';

export interface OptionsProps {
  onClose: () => void;
  /** Erasing the save; left out over a board, which would be erased too */
  save?: { progress: boolean; onErase: () => void };
  /** Opens the drafts; left out where there are none to play */
  onDrafts?: () => void;
}

/** No option for motion: it follows the system's setting */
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
  const canGo = useShowCanGo();
  const { tall, rows } = usePixels();
  const short = tall && rows < SHORT_ROWS;
  // On a low phone the lines need the room between them, and the legend's
  const Apart = short ? Fragment : PickerGroup;
  const setting = (
    id: string,
    on: boolean,
    label: string,
    flip: () => void,
    note?: string,
  ) => (
    <PickerSetting
      id={id}
      value={on ? 'On' : 'Off'}
      values={SWITCH}
      note={note}
      onSelect={flip}
      onStep={flip}
    >
      {label}
    </PickerSetting>
  );
  return (
    <Dialog
      open
      className={`${HUGS_ROWS} ${FITS}`}
      onOpenChange={open => !open && onClose()}
    >
      <Title>Options</Title>
      <Actions>
        <Picker active={!erasing && !installing}>
          {setting(
            'sound',
            sound.sound,
            'Sound',
            () => setSettings({ ...sound, sound: !sound.sound }),
            keys ? 'M mutes everything, anywhere.' : undefined,
          )}
          {setting('music', sound.music, 'Music', () =>
            setSettings({ ...sound, music: !sound.music }),
          )}
          {setting(
            'names',
            names,
            'Names on the board',
            () => setShowNames(!names),
            `A name under every placed figure.${keys ? ' L on the board.' : ''}`,
          )}
          {setting(
            'can-go',
            canGo,
            'Show where they fit',
            () => setShowCanGo(!canGo),
            'Yellow cells where the picked person can still go.',
          )}
          {setting(
            'ticks',
            ticks,
            'Tick off statements',
            () => setTickOff(!ticks),
            'Most of them, once everyone in them is placed.',
          )}
          {setting(
            'dots',
            dots,
            'Dots on taken cells',
            () => setTakenDots(!dots),
            'A pattern on rows and columns someone holds.',
          )}
          {canFullscreen() &&
            setting('fullscreen', full, 'Fullscreen', toggleFullscreen)}
          {install && (
            <Apart>
              <PickerItem
                id="install"
                onSelect={() => {
                  if (!promptInstall()) setInstalling(true);
                }}
              >
                {install.label}
              </PickerItem>
            </Apart>
          )}
          {onDrafts && (
            <Apart>
              <PickerItem
                id="drafts"
                note="For development. They have a save of their own."
                onSelect={onDrafts}
              >
                Draft incidents
              </PickerItem>
            </Apart>
          )}
          {save && (
            <Apart>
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
            </Apart>
          )}
          <Apart>
            <PickerItem id="close" variant="back" onSelect={onClose}>
              Close
            </PickerItem>
          </Apart>
        </Picker>
      </Actions>
      {!short && (
        <Legend
          keys={[
            ['↑↓', 'choose'],
            ['Enter', 'change'],
            ['Esc', 'close'],
          ]}
          touch="Tap a line"
        />
      )}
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
