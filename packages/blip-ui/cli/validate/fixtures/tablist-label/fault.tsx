import { Tab, TabList, Tabs } from '@sebald/blip-ui';

export const Pools = () => (
  <Tabs defaultValue="pm">
    <TabList>
      <Tab value="pm">PM</Tab>
    </TabList>
  </Tabs>
);

// expect: A-TABS-1 @ 5
