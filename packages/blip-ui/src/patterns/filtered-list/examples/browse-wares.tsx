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
  PickerSetting,
  PickerWindow,
} from '../../../components/picker/picker';
import { Screen } from '../../../components/screen/screen';
import { Tag } from '../../../components/tag/tag';
import { TextField } from '../../../components/text-field/text-field';
import { ScreenTitle } from '../../../components/text/text';
import { Legend, Window } from '../../../components/window/window';
import { useKeys } from '../../../hooks/use-keys';

interface Ware {
  id: string;
  name: string;
  price: number;
  owned: number;
  sale?: boolean;
  note: string;
}

const WARES: Ware[] = [
  { id: 'tonic', name: 'Tonic', price: 25, owned: 3, note: 'Heals a little.' },
  {
    id: 'lantern',
    name: 'Lantern',
    price: 12,
    owned: 0,
    sale: true,
    note: 'Lights the way after dark.',
  },
  {
    id: 'charm',
    name: 'Lucky charm',
    price: 8,
    owned: 12,
    note: 'Wards off one bad turn.',
  },
  { id: 'rope', name: 'Rope', price: 45, owned: 1, note: 'Strong enough.' },
  {
    id: 'map',
    name: 'Old map',
    price: 30,
    owned: 0,
    sale: true,
    note: 'Marks a well.',
  },
  { id: 'whistle', name: 'Whistle', price: 5, owned: 0, note: 'Calls a dog.' },
  { id: 'tent', name: 'Tent', price: 55, owned: 0, note: 'Rest anywhere.' },
  {
    id: 'compass',
    name: 'Compass',
    price: 20,
    owned: 1,
    sale: true,
    note: 'Points north.',
  },
  {
    id: 'snake-oil',
    name: 'Snake oil',
    price: 40,
    owned: 2,
    note: 'Cures nothing, loudly.',
  },
  { id: 'oil', name: 'Lamp oil', price: 6, owned: 4, note: 'For the lantern.' },
];

/** What the list shows: every ware, or those on sale */
const SHOW = ['All', 'Sale'] as const;
type Show = (typeof SHOW)[number];

const noop = () => {};

export interface BrowseWaresProps {
  /** The wares found by a search at first: the story of a narrowed list */
  query?: string;
  /** Opens with the search window up: the story of the search step */
  searching?: boolean;
  /** Where the menu's Back and Esc go: the screen before, as the game says */
  onLeave?: () => void;
}

/**
 * A list to filter, with columns: a shop's wares under Item, Price and
 * Owned, the position under the list, scrolling in its window. Show
 * narrows it (All or Sale), stepped by Left and Right; Search opens a
 * window over the menu, hung from its row, whose name is typed and taken
 * back with Enter. The title says what the list shows. Put it on a `Stage`
 */
export function BrowseWares({
  query: initialQuery = '',
  searching = false,
  onLeave = noop,
}: BrowseWaresProps) {
  const [gold, setGold] = useState(60);
  const [wares, setWares] = useState(WARES);
  const [show, setShow] = useState<Show>('All');
  const [query, setQuery] = useState(initialQuery);
  const [asking, setAsking] = useState(searching);
  useKeys({ Escape: onLeave });

  const shown = wares.filter(
    ware =>
      (show === 'All' || ware.sale) &&
      ware.name.toLowerCase().includes(query.toLowerCase()),
  );
  // The title names the list and what narrows it
  const title = [
    show === 'Sale' ? 'Wares on sale' : 'Wares',
    query && `: ${query}`,
  ].join('');
  const step = (by: 1 | -1) =>
    setShow(SHOW[(SHOW.indexOf(show) + by + SHOW.length) % SHOW.length]!);
  const buy = (ware: Ware) => {
    setGold(left => left - ware.price);
    setWares(all =>
      all.map(each =>
        each.id === ware.id ? { ...each, owned: each.owned + 1 } : each,
      ),
    );
  };

  return (
    <Screen>
      <ScreenTitle blurb={`${gold}g to spend.`}>Shop</ScreenTitle>
      <Window>
        <Title>{title}</Title>
        <Actions>
          <Picker
            columns={['Item', 'Price', 'Owned']}
            position
            initial={searching ? 'search' : undefined}
          >
            {shown.map(ware => (
              <PickerItem
                key={ware.id}
                id={ware.id}
                disabled={ware.price > gold}
                note={
                  ware.price > gold ? `${ware.price - gold}g short.` : ware.note
                }
                onSelect={() => buy(ware)}
              >
                {ware.name}
                {ware.sale && <Tag>Sale</Tag>}
                <PickerItemValue>{ware.price}g</PickerItemValue>
                <PickerItemValue>{ware.owned}</PickerItemValue>
              </PickerItem>
            ))}
            <PickerGroup>
              <PickerSetting
                id="show"
                value={show}
                values={SHOW}
                note="Every ware, or only those on sale."
                onStep={step}
              >
                Show
              </PickerSetting>
              <PickerItem
                id="search"
                note="Find wares by their name."
                onSelect={() => setAsking(true)}
              >
                Search
                {query && <PickerItemDetail>{query}</PickerItemDetail>}
              </PickerItem>
            </PickerGroup>
            <PickerGroup>
              <PickerItem id="back" variant="back" onSelect={onLeave}>
                Back
              </PickerItem>
            </PickerGroup>
            {asking && (
              <PickerWindow item="search" onClose={() => setAsking(false)}>
                <Title>Search</Title>
                <Content>
                  <Form
                    onSubmit={data => {
                      // Blank shows every ware again
                      setQuery(String(data.get('query')).trim());
                      setAsking(false);
                    }}
                  >
                    <TextField
                      name="query"
                      maxLength={12}
                      defaultValue={query}
                      autoComplete="off"
                      description="Blank for every ware."
                    >
                      Name
                    </TextField>
                    <Actions>
                      <Button type="submit">Search</Button>
                      <Button
                        variant="secondary"
                        onClick={() => setAsking(false)}
                      >
                        Back
                      </Button>
                    </Actions>
                  </Form>
                </Content>
                <Legend
                  keys={[
                    ['↑↓', 'row'],
                    ['Enter', 'search'],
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
            ['←→', 'show'],
            ['Enter', 'buy'],
            ['Esc', 'back'],
          ]}
          touch="Tap a ware"
        />
      </Window>
    </Screen>
  );
}
