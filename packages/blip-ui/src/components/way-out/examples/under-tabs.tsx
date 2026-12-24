import { useState } from 'react';

import { Controls } from '../../controls/controls';
import { Empty } from '../../empty/empty';
import { Actions, Content, Title } from '../../parts/parts';
import { Picker, PickerGroup, PickerItem } from '../../picker/picker';
import { Screen } from '../../screen/screen';
import { Tab, TabList, TabPanel, Tabs } from '../../tabs/tabs';
import { ScreenTitle } from '../../text/text';
import { Legend } from '../../window/window';
import { WayOut } from '../way-out';

const noop = () => {};

const QUESTS = {
  Open: ['The lost key', 'A letter for Ada', 'The noise upstairs'],
  Done: ['The first day'],
  Failed: [],
};
type Show = keyof typeof QUESTS;

/**
 * A list with tabs: the way out stands under the whole of it and stays as the
 * tab changes, also under a tab with nothing in it, where the arrows go
 * straight to it. Put it on a `Stage`
 */
export function UnderTabs({ onLeave = noop }: { onLeave?: () => void }) {
  const [show, setShow] = useState<Show>('Open');
  const quests = QUESTS[show];
  return (
    <>
      <Screen>
        <ScreenTitle>Quests</ScreenTitle>
        <Tabs
          keys="arrows"
          value={show}
          onValueChange={value => setShow(value as Show)}
        >
          <TabList aria-label="Show">
            {Object.keys(QUESTS).map(name => (
              <Tab key={name} value={name}>
                {name}
              </Tab>
            ))}
          </TabList>
          <TabPanel value={show}>
            <Title>{show}</Title>
            {quests.length ? (
              <Actions>
                <Picker>
                  {quests.map(quest => (
                    <PickerItem key={quest} id={quest} onSelect={noop}>
                      {quest}
                    </PickerItem>
                  ))}
                  {show === 'Open' && (
                    <PickerGroup pinned="bottom">
                      <PickerItem id="map" onSelect={noop}>
                        Show on the map
                      </PickerItem>
                    </PickerGroup>
                  )}
                </Picker>
              </Actions>
            ) : (
              <Content>
                <Empty why="No quest has failed." />
              </Content>
            )}
            <Legend
              keys={[
                ['↑↓', 'choose'],
                ['←→', 'show'],
              ]}
              touch="Tap a quest or a tab"
            />
          </TabPanel>
        </Tabs>
        <WayOut onSelect={onLeave}>Town</WayOut>
      </Screen>
      <Controls />
    </>
  );
}
