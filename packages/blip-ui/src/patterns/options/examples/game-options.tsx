import { useState } from 'react';

import { Button } from '../../../components/button/button';
import { Form } from '../../../components/form/form';
import { Actions, Content } from '../../../components/parts/parts';
import { Screen } from '../../../components/screen/screen';
import { Tab, TabList, TabPanel, Tabs } from '../../../components/tabs/tabs';
import { ScreenTitle } from '../../../components/text/text';
import { Legend } from '../../../components/window/window';
import { useKeys } from '../../../hooks/use-keys';
import { KINDS, KindPages, useOptions } from './settings';

const noop = () => {};

export interface GameOptionsProps {
  /** Where Back and Esc go: the screen before, as the game says */
  onLeave?: () => void;
}

/**
 * The options under tabs: a kind on each (Sound, Display, Game), turned
 * by Q and E (a pad's shoulder buttons), as the arrows step the rows.
 * One window, one form: its settings in `Pages`, the tab's open, and its
 * buttons after them, Back and Defaults in the same place on every tab.
 * Each change counts at once, so there is nothing to send. Put it on a
 * `Stage`
 */
export function GameOptions({ onLeave = noop }: GameOptionsProps) {
  const [kind, setKind] = useState(KINDS[0]!.name);
  const { options, set, reset } = useOptions();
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
              <KindPages kind={kind} options={options} onChange={set} />
              <Actions>
                <Button onClick={onLeave}>Back</Button>
                <Button variant="secondary" onClick={() => reset(kind)}>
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
