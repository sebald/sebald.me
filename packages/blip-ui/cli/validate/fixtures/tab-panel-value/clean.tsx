import { Tab, TabList, TabPanel, Tabs } from '@sebald/blip-ui';

export const Pools = ({ pools }: { pools: string[] }) => (
  <>
    <Tabs defaultValue="pm">
      <TabList aria-label="Pools">
        <Tab value="pm">PM</Tab>
        <Tab value="dev">Dev</Tab>
      </TabList>
      <TabPanel value="pm">…</TabPanel>
      <TabPanel value="dev">…</TabPanel>
    </Tabs>
    <Tabs defaultValue={pools[0]}>
      <TabList aria-label="Pools">
        {pools.map(pool => (
          <Tab key={pool} value={pool}>
            {pool}
          </Tab>
        ))}
      </TabList>
      <TabPanel value={pools[0]}>…</TabPanel>
    </Tabs>
  </>
);
