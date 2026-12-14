import { Actions, Content, Legend, Picker, PickerItem, Title, Window } from '@sebald/blip-ui';

export const Menu = () => (
  <>
    <Window>
      <Title>Options</Title>
      <Actions>
        <Picker>
          <PickerItem id="a">Sound</PickerItem>
        </Picker>
      </Actions>
      <Legend keys={[['↑↓', 'choose'], ['Enter', 'confirm']]} touch="Tap a line" />
    </Window>
    <Window>
      <Title>Score</Title>
      <Content>Three duels won.</Content>
    </Window>
  </>
);
