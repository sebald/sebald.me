import { Tab, TabList, TabPanel, Tabs } from '@sebald/blip-ui';

export const Pools = () => (
  <Tabs defaultValue="pm">
    <TabList aria-label="Pools">
      <Tab value="pm">PM</Tab>
      <Tab value="dev">Dev</Tab>
      <Tab>QA</Tab>
    </TabList>
    <TabPanel value="pm">…</TabPanel>
    <TabPanel value="ops">…</TabPanel>
  </Tabs>
);

// expect: C-TABS-1 @ 7
// expect: C-TABS-1 @ 8
// expect: C-TABS-1 @ 11
