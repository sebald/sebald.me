// expect: C-DIALOG-6 @ 7
import { Dialog, Tab, TabList, TabPanel, Tabs, Title } from '@sebald/blip-ui';

export const Guide = () => (
  <Dialog open>
    <Title>Guide</Title>
    <Tabs defaultValue="rules">
      <TabList aria-label="Pages">
        <Tab value="rules">Rules</Tab>
      </TabList>
      <TabPanel value="rules">One in each row.</TabPanel>
    </Tabs>
  </Dialog>
);
