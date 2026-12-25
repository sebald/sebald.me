import { Actions, Button, Controls, ControlsButton, Picker, PickerItem, Screen, Stage, Title, Window } from '@sebald/blip-ui';

export const Journal = ({ leave, close }: { leave: () => void; close: () => void }) => (
  <Stage name="Journal">
    <Screen>
      <Window>
        <Title>Entries</Title>
        <Actions>
          <Picker>
            <PickerItem id="walk">Back alley</PickerItem>
            <PickerItem id="close" variant="back" onSelect={close}>
              Close
            </PickerItem>
          </Picker>
        </Actions>
      </Window>
      <Actions><Button variant="secondary" onClick={leave}>Back to main menu</Button></Actions>
    </Screen>
    <Controls>
      <ControlsButton onClick={leave}>Back to village</ControlsButton>
    </Controls>
    <Actions>
      <Button variant="secondary" onClick={close}>Cancel</Button>
    </Actions>
  </Stage>
);
