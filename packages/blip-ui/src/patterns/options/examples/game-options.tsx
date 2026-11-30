import { useState } from 'react';

import { Button } from '../../../components/button/button';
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

interface Row {
  name: string;
  label: string;
  values: readonly string[];
  /** What a new player has, which Defaults puts back */
  initial: string;
  range?: boolean;
  description?: string;
}

/**
 * The options, a page each: three rows, all that fit the smallest wide
 * stage (2.25x) with the tabs and the buttons. A fourth goes on a page
 */
const PAGES: { name: string; rows: Row[] }[] = [
  {
    name: 'Sound',
    rows: [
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
    rows: [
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
    rows: [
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

/** Each row's value as it is first: the rows' own `initial` */
const initial = (rows: Row[]) =>
  Object.fromEntries(rows.map(row => [row.name, row.initial]));

const noop = () => {};

export interface GameOptionsProps {
  /** Where Back and Esc go: the screen before, as the game says */
  onLeave?: () => void;
}

/**
 * The options screen: pages of steppers under tabs, Sound, Display and
 * Game, turned by Q and E (a pad's shoulder buttons), as the arrows step
 * the rows. Each change counts at once, as in a game, so there is
 * nothing to send: Back leaves, Defaults puts the page's rows back. The
 * volumes are ranges, which stop at their ends. Put it on a `Stage`
 */
export function GameOptions({ onLeave = noop }: GameOptionsProps) {
  const [options, setOptions] = useState(() =>
    initial(PAGES.flatMap(page => page.rows)),
  );
  useKeys({ Escape: onLeave });
  const legend = (
    <Legend
      keys={[
        ['Q E', 'page'],
        ['↑↓', 'row'],
        ['←→', 'change'],
        ['Esc', 'back'],
      ]}
      touch="Tap a tab or a row"
    />
  );

  return (
    <Screen>
      <ScreenTitle blurb="Each change counts at once.">Options</ScreenTitle>
      {/* A page each: the window keeps the size of the largest, and Q and
          E take the focus to the same row of the next */}
      <Tabs keys="shoulders" defaultValue="Sound">
        <TabList aria-label="Options">
          {PAGES.map(page => (
            <Tab key={page.name} value={page.name}>
              {page.name}
            </Tab>
          ))}
        </TabList>
        {PAGES.map(page => (
          <TabPanel key={page.name} value={page.name}>
            <Content>
              <Form>
                {page.rows.map(row => (
                  <Stepper
                    key={row.name}
                    name={row.name}
                    values={row.values}
                    range={row.range}
                    value={options[row.name]}
                    onValueChange={value =>
                      setOptions(all => ({ ...all, [row.name]: value }))
                    }
                    description={row.description}
                  >
                    {row.label}
                  </Stepper>
                ))}
                <Actions>
                  <Button onClick={onLeave}>Back</Button>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      setOptions(all => ({ ...all, ...initial(page.rows) }))
                    }
                  >
                    Defaults
                  </Button>
                </Actions>
              </Form>
            </Content>
            {legend}
          </TabPanel>
        ))}
      </Tabs>
    </Screen>
  );
}
