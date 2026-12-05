import { BitmapText, Content, TabPanel, Tabs, Title, Window } from '@sebald/blip-ui';

export const Result = () => (
  <>
    <Window>
      <Title>Result</Title>
      <BitmapText>Victory</BitmapText>
    </Window>
    <Tabs defaultValue="a">
      <TabPanel value="a">
        <BitmapText>Round 2</BitmapText>
      </TabPanel>
    </Tabs>
  </>
);

// expect: C-BITMAP-TEXT-2 @ 7
// expect: C-BITMAP-TEXT-2 @ 11
