import { useState } from 'react';

import { Confirm } from '../../../components/confirm/confirm';
import { Actions, Title } from '../../../components/parts/parts';
import {
  Picker,
  PickerGroup,
  PickerItem,
  PickerItemDetail,
  PickerItemValue,
} from '../../../components/picker/picker';
import { Screen } from '../../../components/screen/screen';
import { Tab, TabList, TabPanel, Tabs } from '../../../components/tabs/tabs';
import { ScreenTitle, Text } from '../../../components/text/text';
import { Legend } from '../../../components/window/window';
import { useKeys } from '../../../hooks/use-keys';
import { useTimeReadout } from '../../../hooks/use-time-readout';
import { useAnnounce } from '../../../providers/announcer';

/** A game as a slot keeps it */
interface Save {
  place: string;
  leader: string;
  level: number;
  /** Seconds played */
  played: number;
  /** An ISO date */
  savedAt: string;
}

/** The game being played, which a save writes down */
const CURRENT: Omit<Save, 'savedAt'> = {
  place: 'The old well',
  leader: 'Rowan',
  level: 4,
  played: 13920,
};

/** When the game is saved at the screen, fixed here so the example reads the same each time */
const NOW = '2026-12-01T19:05:00Z';

const MODES = ['Save', 'Load'] as const;
type Mode = (typeof MODES)[number];

const noop = () => {};

export interface SaveOrLoadProps {
  /** The three slots at first, `null` for an empty one */
  slots?: (Save | null)[];
  /** The tab open at first */
  mode?: Mode;
  /** Where Back and Esc go: the screen before, as the game says */
  onLeave?: () => void;
}

/**
 * One screen to save and to load, three slots: Save and Load are the tabs
 * of one window, so the player always sees which one it is. Each slot
 * names the place, the play time at its end, and under them who leads
 * the party and when it was saved. An empty slot says Empty, and is
 * dimmed when loading. Saving over a game asks first, naming it; what
 * saved or loaded is said under the window and to a screen reader. Put it
 * on a `Stage`
 */
export function SaveOrLoad({
  slots: initialSlots = [
    {
      place: 'Hollow Gate',
      leader: 'Rowan',
      level: 4,
      played: 12300,
      savedAt: '2026-12-01T18:40:00Z',
    },
    {
      place: 'The mill',
      leader: 'Rowan',
      level: 3,
      played: 7260,
      savedAt: '2026-11-30T21:05:00Z',
    },
    null,
  ],
  mode: initialMode = 'Save',
  onLeave = noop,
}: SaveOrLoadProps) {
  const announce = useAnnounce();
  // Fixed language and zone so the example reads the same everywhere; a
  // real game omits both and writes for the player's own
  const { playTime, duration, savedAt } = useTimeReadout({
    locale: 'en-GB',
    timeZone: 'UTC',
  });
  const [slots, setSlots] = useState(initialSlots);
  const [mode, setMode] = useState<Mode>(initialMode);
  const [said, setSaid] = useState('Pick a slot.');
  // The slot a save would write over, asked about first
  const [asking, setAsking] = useState<number | null>(null);
  useKeys({ Escape: onLeave });

  const say = (words: string) => {
    setSaid(words);
    announce(words);
  };
  const save = (index: number) => {
    setSlots(all =>
      all.map((slot, i) => (i === index ? { ...CURRENT, savedAt: NOW } : slot)),
    );
    say(`Saved to slot ${index + 1}.`);
  };
  /** What a slot holds, for the question before it is written over */
  const describe = (slot: Save) =>
    `It holds ${slot.place}: ${slot.leader}, level ${slot.level}, played ${playTime(slot.played)}. That game is lost.`;
  const load = (index: number) => say(`Loaded slot ${index + 1}.`);

  return (
    <>
      <Screen>
        <ScreenTitle
          blurb={`Now: ${CURRENT.place}, ${CURRENT.leader}, level ${CURRENT.level}`}
        >
          Saves
        </ScreenTitle>
        <Tabs
          keys="arrows"
          value={mode}
          onValueChange={value => setMode(value as Mode)}
        >
          <TabList aria-label="Saves">
            {MODES.map(value => (
              <Tab key={value} value={value}>
                {value}
              </Tab>
            ))}
          </TabList>
          {/* One panel for both: the slots stay where they are */}
          <TabPanel value={mode}>
            <Title>{mode === 'Save' ? 'Save to a slot' : 'Load a slot'}</Title>
            <Actions>
              <Picker key={mode}>
                {slots.map((slot, index) =>
                  slot ? (
                    <PickerItem
                      key={index}
                      id={`slot-${index + 1}`}
                      onSelect={() =>
                        mode === 'Save' ? setAsking(index) : load(index)
                      }
                    >
                      {`Slot ${index + 1}: ${slot.place}`}
                      <PickerItemValue>
                        <time dateTime={duration(slot.played)}>
                          {playTime(slot.played)}
                        </time>
                      </PickerItemValue>
                      <PickerItemDetail>
                        {`${slot.leader}, level ${slot.level} · `}
                        <time dateTime={slot.savedAt}>
                          {savedAt(slot.savedAt)}
                        </time>
                      </PickerItemDetail>
                    </PickerItem>
                  ) : (
                    <PickerItem
                      key={index}
                      id={`slot-${index + 1}`}
                      // Nothing to load from it; to save to, it is free
                      disabled={mode === 'Load'}
                      note={
                        mode === 'Load'
                          ? 'Nothing saved in this slot.'
                          : 'Free: saving here loses nothing.'
                      }
                      onSelect={() => save(index)}
                    >
                      {`Slot ${index + 1}: Empty`}
                    </PickerItem>
                  ),
                )}
                <PickerGroup>
                  <PickerItem id="back" variant="back" onSelect={onLeave}>
                    Back
                  </PickerItem>
                </PickerGroup>
              </Picker>
            </Actions>
            <Legend
              keys={[
                ['↑↓', 'choose'],
                ['←→', 'save · load'],
                ['Enter', mode === 'Save' ? 'save' : 'load'],
                ['Esc', 'back'],
              ]}
              touch="Tap a slot or a tab"
            />
          </TabPanel>
        </Tabs>
        <Text size="small" className="self-center">
          {said}
        </Text>
      </Screen>
      {/* Over the stage, not in the screen's column */}
      {asking !== null && slots[asking] && (
        <Confirm
          title={`Save over slot ${asking + 1}?`}
          confirm="Save over it"
          cancel="Keep it"
          onConfirm={() => {
            save(asking);
            setAsking(null);
          }}
          onCancel={() => setAsking(null)}
        >
          {describe(slots[asking]!)}
        </Confirm>
      )}
    </>
  );
}
