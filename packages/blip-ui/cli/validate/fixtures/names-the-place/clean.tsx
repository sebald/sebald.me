import { Actions, Button, Controls, IconButton, Picker, PickerItem, Screen, Stage, Title, Window } from '@sebald/blip-ui';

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
      <IconButton slot="leave" icon="back" label="Back to village" aria-label="Back to village (Esc)" onClick={leave} />
    </Controls>
    <Actions>
      <Button variant="secondary" onClick={close}>Cancel</Button>
    </Actions>
  </Stage>
);
