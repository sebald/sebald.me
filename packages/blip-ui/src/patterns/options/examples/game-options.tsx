import { useState } from 'react';

import { Button } from '../../../components/button/button';
import { FormPage, FormPages } from '../../../components/form-pages/form-pages';
import { Form } from '../../../components/form/form';
import { Actions, Content } from '../../../components/parts/parts';
import { Screen } from '../../../components/screen/screen';
import { Stepper } from '../../../components/stepper/stepper';
import { Tab, TabList, TabPanel, Tabs } from '../../../components/tabs/tabs';
import { ScreenTitle } from '../../../components/text/text';
import { Legend } from '../../../components/window/window';
import { useKeys } from '../../../hooks/use-keys';

/** A volume, low to high: a range, which stops at its ends */
const VOLUME = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
const SWITCH = ['Off', 'On'];

interface Setting {
  name: string;
  label: string;
  values: readonly string[];
  /** What a new player has, which Defaults puts back */
  initial: string;
  range?: boolean;
  description?: string;
}

/**
 * A game's options by kind, three to a kind: what fits the smallest wide
 * stage (2.25x) in a window with its buttons. A fourth goes in a kind
 */
const KINDS: { name: string; settings: Setting[] }[] = [
  {
    name: 'Sound',
    settings: [
      {
        name: 'music',
        label: 'Music',
        values: VOLUME,
        initial: '7',
        range: true,
      },
      {
        name: 'effects',
        label: 'Effects',
        values: VOLUME,
        initial: '7',
        range: true,
      },
      {
        name: 'away',
        label: 'Away',
        values: ['Play', 'Mute'],
        initial: 'Mute',
        description: 'When the game is not in front.',
      },
    ],
  },
  {
    name: 'Display',
    settings: [
      {
        name: 'speed',
        label: 'Text',
        values: ['Slow', 'Normal', 'Fast'],
        initial: 'Normal',
      },
      { name: 'shake', label: 'Shake', values: SWITCH, initial: 'On' },
      {
        name: 'flashes',
        label: 'Flashes',
        values: ['Full', 'Fewer'],
        initial: 'Full',
        description: 'Fewer for eyes that flashes hurt.',
      },
    ],
  },
  {
    name: 'Game',
    settings: [
      {
        name: 'mode',
        label: 'Mode',
        values: ['Easy', 'Normal', 'Hard'],
        initial: 'Normal',
      },
      { name: 'hints', label: 'Hints', values: SWITCH, initial: 'On' },
      { name: 'autosave', label: 'Autosave', values: SWITCH, initial: 'On' },
    ],
  },
];

/** Each setting's value as a new player has it */
const initial = (settings: Setting[]) =>
  Object.fromEntries(settings.map(setting => [setting.name, setting.initial]));

/** A kind's settings, by its name */
const settingsOf = (kind: string) =>
  KINDS.find(each => each.name === kind)?.settings ?? [];

const noop = () => {};

export interface GameOptionsProps {
  /** Where Back and Esc go: the screen before, as the game says */
  onLeave?: () => void;
}

/**
 * The options under tabs: a kind on each (Sound, Display, Game), turned
 * by Q and E (a pad's shoulder buttons), as the arrows step the rows.
 * One window, one form: its settings in `FormPages`, the tab's open, and its
 * buttons after them, Back and Defaults in the same place on every tab.
 * Each change counts at once, so there is nothing to send. Put it on a
 * `Stage`
 */
export function GameOptions({ onLeave = noop }: GameOptionsProps) {
  const [kind, setKind] = useState(KINDS[0]!.name);
  const [options, setOptions] = useState(() =>
    initial(KINDS.flatMap(each => each.settings)),
  );
  const set = (name: string, value: string) =>
    setOptions(all => ({ ...all, [name]: value }));
  // Defaults: the open kind's settings as a new player has them
  const reset = () =>
    setOptions(all => ({ ...all, ...initial(settingsOf(kind)) }));
  useKeys({ Escape: onLeave });

  return (
    <Screen>
      <ScreenTitle blurb="Each change counts at once.">Options</ScreenTitle>
      <Tabs
        keys="shoulders"
        value={kind}
        onValueChange={value => setKind(String(value))}
      >
        <TabList aria-label="Options">
          {KINDS.map(each => (
            <Tab key={each.name} value={each.name}>
              {each.name}
            </Tab>
          ))}
        </TabList>
        {/* One panel for every tab: the pages change in it, the buttons
            stay; Q and E take the focus to the same row of the next */}
        <TabPanel value={kind}>
          <Content>
            <Form>
              <FormPages value={kind}>
                {KINDS.map(each => (
                  <FormPage key={each.name} value={each.name}>
                    {each.settings.map(setting => (
                      <Stepper
                        key={setting.name}
                        name={setting.name}
                        values={setting.values}
                        range={setting.range}
                        value={options[setting.name]}
                        onValueChange={value => set(setting.name, value)}
                        description={setting.description}
                      >
                        {setting.label}
                      </Stepper>
                    ))}
                  </FormPage>
                ))}
              </FormPages>
              <Actions>
                <Button onClick={onLeave}>Back</Button>
                <Button variant="secondary" onClick={reset}>
                  Defaults
                </Button>
              </Actions>
            </Form>
          </Content>
          <Legend
            keys={[
              ['Q E', 'tab'],
              ['↑↓', 'row'],
              ['←→', 'change'],
              ['Esc', 'back'],
            ]}
            touch="Tap a tab or a row"
          />
        </TabPanel>
      </Tabs>
    </Screen>
  );
}
