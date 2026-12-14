import { Tab, TabList, Tabs } from '@sebald/blip-ui';

export const Pools = () => (
  <Tabs defaultValue="pm">
    <TabList aria-label="Pools">
      <Tab value="pm">PM</Tab>
    </TabList>
  </Tabs>
);
