'use client';

import {
  Actions,
  Content,
  Legend,
  Picker,
  PickerItem,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TabsDialog,
} from '@sebald/blip-ui';

import { RULES } from '../lib/office-guide';
import { FurniturePage, WallsPage } from './office-guide';
import { READING } from './reading';

const RulesPage = () => (
  <ol className="m-0 grid list-none gap-related p-0">
    {RULES.map((rule, i) => (
      <li key={rule} className="flex gap-[1ch]">
        <span className="shrink-0">{i + 1}.</span>
        <span>{rule}</span>
      </li>
    ))}
  </ol>
);

const PAGES = [
  { name: 'Rules', Page: RulesPage },
  { name: 'Furniture', Page: FurniturePage },
  { name: 'Doors', Page: WallsPage },
];

/** The rules, and what the office's furniture and walls mean for them; from the title and from Pause */
export const RulesDialog = ({ onClose }: { onClose: () => void }) => (
  <TabsDialog
    aria-label="How to play"
    size="large"
    className="not-tall:max-w-[calc(var(--px)*304)]"
    open
    onOpenChange={open => !open && onClose()}
  >
    <Tabs defaultValue="Rules" keys="arrows">
      <TabList aria-label="Pages" activateOnFocus>
        {PAGES.map(({ name }) => (
          <Tab key={name} value={name}>
            {name}
          </Tab>
        ))}
      </TabList>
      {PAGES.map(({ name, Page }) => (
        <TabPanel key={name} value={name}>
          <Content className={READING}>
            <Page />
          </Content>
          <Actions>
            <Picker label="How to play">
              <PickerItem id="close" variant="back" onSelect={onClose}>
                Close
              </PickerItem>
            </Picker>
          </Actions>
          <Legend
            keys={[
              ['←→', 'page'],
              ['↑↓', 'scroll'],
              ['Esc', 'close'],
            ]}
            touch="Tap a tab"
          />
        </TabPanel>
      ))}
    </Tabs>
  </TabsDialog>
);
