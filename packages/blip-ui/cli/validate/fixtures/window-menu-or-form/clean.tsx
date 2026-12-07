import { Actions, Content, Empty, Form, Picker, PickerItem, PickerWindow, TextField, Title, Window } from '@sebald/blip-ui';

export const Menu = () => (
  <>
    <Window>
      <Title>Options</Title>
      <Actions>
        <Picker>
          <PickerItem id="a">Sound</PickerItem>
        </Picker>
      </Actions>
    </Window>
    <Window>
      <Title>Rename</Title>
      <Form>
        <TextField name="name">Name</TextField>
      </Form>
    </Window>
    {/* Pick, then edit: the form is the stacked window's, not the menu's */}
    <Window>
      <Title>Party</Title>
      <Actions>
        <Picker>
          <PickerItem id="ash">Ash</PickerItem>
          <PickerWindow item="ash" onClose={() => {}}>
            <Title>Ash</Title>
            <Content>
              <Form>
                <TextField name="name">Name</TextField>
              </Form>
            </Content>
          </PickerWindow>
        </Picker>
      </Actions>
    </Window>
    {/* A stacked menu: its Picker is not a second one in the window */}
    <Window>
      <Title>Pack</Title>
      <Actions>
        <Picker>
          <PickerItem id="potion">Potion</PickerItem>
          <PickerWindow item="potion" onClose={() => {}}>
            <Title>Potion</Title>
            <Actions>
              <Picker>
                <PickerItem id="use">Use</PickerItem>
              </Picker>
            </Actions>
          </PickerWindow>
        </Picker>
      </Actions>
    </Window>
    {/* An Empty's Picker or the list's: one branch renders, never both */}
    <Window>
      <Title>Items</Title>
      <Actions>
        {items.length === 0 ? (
          <Empty why="Your pack is empty.">
            <Picker>
              <PickerItem id="back">Back</PickerItem>
            </Picker>
          </Empty>
        ) : (
          <Picker>
            <PickerItem id="potion">Potion</PickerItem>
          </Picker>
        )}
      </Actions>
    </Window>
  </>
);

const items: string[] = [];
