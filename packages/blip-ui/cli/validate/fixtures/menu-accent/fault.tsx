import { Actions, Picker, PickerItem, Screen, ScreenTitle, Title, Window } from '@sebald/blip-ui';

export const Opening = ({ go }: { go: (to: string) => void }) => (
  <Screen>
    <ScreenTitle>Ferryman</ScreenTitle>
    <Window>
      <Title>Menu</Title>
      <Actions>
        <Picker>
          <PickerItem id="continue" onSelect={() => go('camp')}>Continue</PickerItem>
          <PickerItem id="new" onSelect={() => go('new')}>New game</PickerItem>
        </Picker>
      </Actions>
    </Window>
  </Screen>
);

// expect: P-MENU-SCREEN-3 @ 9
