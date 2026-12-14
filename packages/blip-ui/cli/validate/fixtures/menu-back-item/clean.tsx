import { Actions, Picker, PickerGroup, PickerItem, Title, Window } from '@sebald/blip-ui';

export const Menu = ({ back }: { back: () => void }) => (
  <Window>
    <Title>Options</Title>
    <Actions>
      <Picker>
        <PickerItem id="sound">Sound</PickerItem>
        <PickerGroup>
          <PickerItem id="back" variant="back" onSelect={back}>
            Back
          </PickerItem>
        </PickerGroup>
      </Picker>
    </Actions>
  </Window>
);
