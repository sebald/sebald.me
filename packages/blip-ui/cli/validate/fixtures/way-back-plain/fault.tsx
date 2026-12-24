import { Actions, Button, Picker, PickerItem, PixelIcon, Title, Window } from '@sebald/blip-ui';

export const Journal = ({ leave, open }: { leave: () => void; open: () => void }) => (
  <>
    <Window>
      <Title>Entries</Title>
      <Actions>
        <Picker>
          <PickerItem id="menu" variant="accent" onSelect={leave}>Back to main menu</PickerItem>
          <PickerItem id="back" variant="back" onSelect={leave}><PixelIcon icon="back" /> Back to camp</PickerItem>
          <PickerItem id="town" variant="back" onSelect={leave}>← Back to village</PickerItem>
        </Picker>
      </Actions>
    </Window>
    <Actions>
      <Button variant="secondary" onClick={leave}><PixelIcon icon="back" /> Back to camp</Button>
    </Actions>
  </>
);

// expect: C-MENUS-AND-FORMS-5 @ 9
// expect: C-MENUS-AND-FORMS-5 @ 10
// expect: C-MENUS-AND-FORMS-5 @ 11
// expect: C-MENUS-AND-FORMS-5 @ 16
