import { Tab, TabList, TabPanel, Tabs, TabsDialog } from '@sebald/blip-ui';

export const Guide = () => (
  <TabsDialog open aria-label="Office guide">
    <Tabs defaultValue="rules">
      <TabList aria-label="Pages">
        <Tab value="rules">Rules</Tab>
      </TabList>
      <TabPanel value="rules">One in each row.</TabPanel>
    </Tabs>
  </TabsDialog>
);
