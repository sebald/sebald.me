import { useState } from 'react';

import { Actions, Title } from '../../../components/parts/parts';
import {
  Picker,
  PickerGroup,
  PickerItem,
  PickerItemDetail,
  PickerItemValue,
  PickerWindow,
} from '../../../components/picker/picker';
import { Screen } from '../../../components/screen/screen';
import { ScreenTitle } from '../../../components/text/text';
import { Legend, Window } from '../../../components/window/window';
import { useKeys } from '../../../hooks/use-keys';

const HEROES = [
  { id: 'rowan', name: 'Rowan', luck: 4 },
  { id: 'mira', name: 'Mira', luck: 9 },
];

interface Charm {
  id: string;
  name: string;
  luck: number;
  /** The hero who wears it, by id */
  worn?: string;
}

const CHARMS: Charm[] = [
  { id: 'clover', name: 'Clover pin', luck: 2, worn: 'rowan' },
  { id: 'tooth', name: 'Wolf tooth', luck: 3 },
];

const noop = () => {};

export interface GiveACharmProps {
  /** A charm whose window is open at first, by id: the story of the second step */
  giving?: string;
  /** Where the menu's Back and Esc go: the screen before, as the game says */
  onLeave?: () => void;
}

/**
 * Pick a thing, then who gets it: a menu window of charms, and a second menu
 * about the one picked, hung from its row over the first. Each hero's row
 * shows what decides the pick. Picking one, Back or Esc closes it, and the
 * first menu has the keys again on that charm. Put it on a `Stage`
 */
export function GiveACharm({
  giving: initial,
  onLeave: leave = noop,
}: GiveACharmProps) {
  const [charms, setCharms] = useState(CHARMS);
  // The charm being given; its window is open while it is set
  const [giving, setGiving] = useState(initial);
  const charm = charms.find(each => each.id === giving);
  const close = () => setGiving(undefined);
  const give = (worn: string) => {
    setCharms(all =>
      all.map(each => (each.id === giving ? { ...each, worn } : each)),
    );
    close();
  };
  const nameOf = (id?: string) => HEROES.find(hero => hero.id === id)?.name;
  // While the stacked window is open it has Esc, not the screen
  useKeys({ Escape: leave });

  return (
    <Screen>
      <ScreenTitle>Charms</ScreenTitle>
      <Window>
        <Title>Pouch</Title>
        <Actions>
          <Picker initial={initial}>
            {charms.map(each => (
              <PickerItem
                key={each.id}
                id={each.id}
                onSelect={() => setGiving(each.id)}
              >
                {each.name}
                <PickerItemValue>Luck +{each.luck}</PickerItemValue>
                <PickerItemDetail>
                  {each.worn ? `${nameOf(each.worn)} wears it` : 'Nobody’s'}
                </PickerItemDetail>
              </PickerItem>
            ))}
            <PickerGroup>
              <PickerItem id="back" variant="back" onSelect={leave}>
                Back
              </PickerItem>
            </PickerGroup>
            {charm && (
              // In the first Picker, so it hangs from the charm's row
              <PickerWindow key={charm.id} item={charm.id} onClose={close}>
                <Title>{charm.name}</Title>
                <Actions>
                  <Picker>
                    {HEROES.map(hero => (
                      <PickerItem
                        key={hero.id}
                        id={hero.id}
                        disabled={charm.worn === hero.id}
                        note={
                          charm.worn === hero.id ? 'Wears it now.' : undefined
                        }
                        onSelect={() => give(hero.id)}
                      >
                        {hero.name}
                        <PickerItemValue>Luck {hero.luck}</PickerItemValue>
                      </PickerItem>
                    ))}
                    <PickerGroup>
                      <PickerItem id="back" variant="back" onSelect={close}>
                        Back
                      </PickerItem>
                    </PickerGroup>
                  </Picker>
                </Actions>
                <Legend
                  keys={[
                    ['↑↓', 'choose'],
                    ['Enter', 'give'],
                    ['Esc', 'back'],
                  ]}
                  touch="Tap a hero"
                />
              </PickerWindow>
            )}
          </Picker>
        </Actions>
        <Legend
          keys={[
            ['↑↓', 'choose'],
            ['Enter', 'give'],
            ['Esc', 'back'],
          ]}
          touch="Tap a charm"
        />
      </Window>
    </Screen>
  );
}
