import { useState } from 'react';

import { Actions, Content, Title } from '../../parts/parts';
import { Picker, PickerItem } from '../../picker/picker';
import { Tab, TabList, TabPanel, Tabs } from '../../tabs/tabs';
import { Text } from '../../text/text';
import { Legend, Window } from '../../window/window';
import { TabsDialog } from '../dialog';

const PAGES = [
  {
    value: 'rules',
    name: 'Rules',
    lines: [
      'Everyone has one place: one in each row, one in each column.',
      'Every statement is true.',
      'Name the culprit once everyone is placed.',
    ],
  },
  {
    value: 'furniture',
    name: 'Furniture',
    lines: [
      'Chair: someone can sit on it.',
      'Sofa: two cells wide, and someone can sit on each.',
      'Desk: nobody stands on it. Whoever works there sits beside it.',
      'Plant: nobody stands on it, and nobody hides behind it.',
      'Printer: nobody stands on it. It is always out of paper.',
      'Water cooler: nobody stands on it. Everyone meets beside it.',
      'Whiteboard: it hangs on the wall and takes no cell.',
      'Rug: someone can stand on it, as on any floor.',
      'Server rack: nobody stands on it. It hums.',
      'Filing cabinet: nobody stands on it. Nobody opens it either.',
      'Fridge: nobody stands on it. The yoghurt in it has a name on it.',
      'Copier: nobody stands on it. It is not the printer.',
      'Beanbag: someone can sit on it. Getting up is another matter.',
      'Coffee machine: nobody stands on it. It is the first to be missed.',
    ],
  },
  {
    value: 'walls',
    name: 'Doors',
    lines: [
      'A wall ends "beside": two people either side of one are not.',
      'A door is still a wall for that.',
      'A window is on an outside wall.',
    ],
  },
];

/**
 * How something works in pages, over a menu: the tabs are the dialog's
 * window, and the long page scrolls in it
 */
export function OfficeGuide({
  defaultOpen = false,
}: {
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <>
      <Window>
        <Title>Menu</Title>
        <Actions>
          <Picker>
            <PickerItem id="guide" onSelect={() => setOpen(true)}>
              Office guide
            </PickerItem>
            <PickerItem id="leave" onSelect={() => {}}>
              Leave
            </PickerItem>
          </Picker>
        </Actions>
        <Legend
          keys={[
            ['↑↓', 'choose'],
            ['Enter', 'confirm'],
          ]}
          touch="Tap a line"
        />
      </Window>
      <TabsDialog
        aria-label="Office guide"
        size="large"
        open={open}
        onOpenChange={setOpen}
      >
        <Tabs defaultValue="rules" keys="arrows">
          <TabList aria-label="Pages" activateOnFocus>
            {PAGES.map(page => (
              <Tab key={page.value} value={page.value}>
                {page.name}
              </Tab>
            ))}
          </TabList>
          {PAGES.map(page => (
            <TabPanel key={page.value} value={page.value}>
              <Content>
                {page.lines.map(line => (
                  <Text key={line}>{line}</Text>
                ))}
              </Content>
              <Actions>
                <Picker label="Office guide">
                  <PickerItem
                    id="back"
                    variant="back"
                    onSelect={() => setOpen(false)}
                  >
                    Close
                  </PickerItem>
                </Picker>
              </Actions>
              <Legend
                keys={[
                  ['←→', 'page'],
                  ['↑↓', 'scroll'],
                  ['Esc', 'back'],
                ]}
                touch="Tap a tab"
              />
            </TabPanel>
          ))}
        </Tabs>
      </TabsDialog>
    </>
  );
}
