import { Actions, Button, Picker, PickerItem, PixelIcon, Title, Window } from '@sebald/blip-ui';

export const Journal = ({ leave, open }: { leave: () => void; open: () => void }) => (
  <>
    <Window>
      <Title>Entries</Title>
      <Actions>
        <Picker>
          <PickerItem id="first" variant="accent" onSelect={open}>The first day</PickerItem>
          <PickerItem id="back" variant="back" onSelect={leave}>Back to main menu</PickerItem>
        </Picker>
      </Actions>
    </Window>
    <Actions>
      <Button variant="secondary" onClick={leave}>Cancel</Button>
    </Actions>
  </>
);
