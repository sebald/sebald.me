import { useState } from 'react';

import { Button } from '../../../components/button/button';
import { Form } from '../../../components/form/form';
import { Actions, Content, Title } from '../../../components/parts/parts';
import {
  Picker,
  PickerGroup,
  PickerItem,
  PickerItemDetail,
  PickerItemValue,
  PickerWindow,
} from '../../../components/picker/picker';
import { Screen } from '../../../components/screen/screen';
import { TextField } from '../../../components/text-field/text-field';
import { ScreenTitle } from '../../../components/text/text';
import { Legend, Window } from '../../../components/window/window';
import { useKeys } from '../../../hooks/use-keys';

interface Hero {
  id: string;
  name: string;
  level: string;
  role: string;
}

const HEROES: Hero[] = [
  { id: 'hero-1', name: 'Rowan', level: 'Lv 4', role: 'Knight' },
  { id: 'hero-2', name: 'Mira', level: 'Lv 3', role: 'Mender' },
];

const noop = () => {};

export interface NameAHeroProps {
  /** A hero whose window is open at first, by id: the story of the second step */
  editing?: string;
  /** Where the menu's Back and Esc go: the screen before, as the game says */
  onLeave?: () => void;
}

/**
 * Pick, then edit: a menu window of heroes, and a window about the one
 * picked, hung from its row over the menu. The menu stays in sight, its cursor
 * held on the hero; the stacked window has the keys. Save, Back
 * or Esc closes it, and the menu has the keys again on that hero. Back in
 * the menu, and Esc there, leave the screen. Put it on a `Stage`
 */
export function NameAHero({
  editing: initial,
  onLeave = noop,
}: NameAHeroProps) {
  const [heroes, setHeroes] = useState(HEROES);
  // The hero being renamed; its window is open while it is set
  const [editing, setEditing] = useState(initial);
  const hero = heroes.find(each => each.id === editing);
  const close = () => setEditing(undefined);
  // The menu's Back and Esc leave the screen. While the stacked window is
  // open it has Esc, not the screen
  const leave = onLeave;
  useKeys({ Escape: leave });

  return (
    <Screen>
      <ScreenTitle blurb="Pick a hero to rename.">Party</ScreenTitle>
      <Window>
        <Title>Heroes</Title>
        <Actions>
          <Picker initial={initial}>
            {heroes.map(each => (
              <PickerItem
                key={each.id}
                id={each.id}
                onSelect={() => setEditing(each.id)}
              >
                {each.name}
                <PickerItemValue>{each.level}</PickerItemValue>
                <PickerItemDetail>{each.role}</PickerItemDetail>
              </PickerItem>
            ))}
            <PickerItem
              id="hero-3"
              disabled
              note="No hero in this seat to rename."
              onSelect={noop}
            >
              Empty
            </PickerItem>
            <PickerGroup>
              <PickerItem id="back" variant="back" onSelect={leave}>
                Back
              </PickerItem>
            </PickerGroup>
            {hero && (
              // Keyed by the hero: another hero picked is another window
              <PickerWindow key={hero.id} item={hero.id} onClose={close}>
                <Title>{hero.name}</Title>
                <Content>
                  <Form
                    onSubmit={data => {
                      // A name left blank keeps the old one: a hero always has one
                      const name = String(data.get('name')).trim() || hero.name;
                      setHeroes(all =>
                        all.map(each =>
                          each.id === hero.id ? { ...each, name } : each,
                        ),
                      );
                      close();
                    }}
                  >
                    <TextField
                      name="name"
                      maxLength={12}
                      defaultValue={hero.name}
                      autoComplete="off"
                    >
                      Name
                    </TextField>
                    <Actions>
                      <Button type="submit">Save</Button>
                      <Button variant="secondary" onClick={close}>
                        Back
                      </Button>
                    </Actions>
                  </Form>
                </Content>
                <Legend
                  keys={[
                    ['↑↓', 'row'],
                    ['Enter', 'save'],
                    ['Esc', 'back'],
                  ]}
                  touch="Tap the name"
                />
              </PickerWindow>
            )}
          </Picker>
        </Actions>
        <Legend
          keys={[
            ['↑↓', 'choose'],
            ['Enter', 'rename'],
            ['Esc', 'back'],
          ]}
          touch="Tap a hero"
        />
      </Window>
    </Screen>
  );
}
