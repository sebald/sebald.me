import { Actions, Button, Controls, ControlsButton, IconButton, Picker, PickerItem, Screen, Stage, Title, Window } from '@sebald/blip-ui';

export const Journal = ({ leave }: { leave: () => void }) => (
  <Stage name="Journal">
    <Screen>
      <Window>
        <Title>Entries</Title>
        <Actions>
          <Picker>
            <PickerItem id="back" variant="back" onSelect={leave}>
              Back
            </PickerItem>
          </Picker>
        </Actions>
      </Window>
      <Actions><Button variant="secondary" onClick={leave}>Back</Button></Actions>
    </Screen>
    <Controls>
      <IconButton slot="leave" icon="pause" label="Back to the menu" aria-label="Back (Esc)" onClick={leave} />
    </Controls>
    <Controls>
      <ControlsButton onClick={leave}>Back</ControlsButton>
    </Controls>
    <Actions>
      <Button variant="secondary" onClick={leave}>Back</Button>
    </Actions>
  </Stage>
);

// expect: C-MENUS-AND-FORMS-4 @ 10
// expect: C-MENUS-AND-FORMS-4 @ 16
// expect: C-MENUS-AND-FORMS-4 @ 19
// expect: C-MENUS-AND-FORMS-4 @ 22
// expect: C-MENUS-AND-FORMS-4 @ 25
