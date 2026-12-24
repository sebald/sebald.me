import { useEffect, useState } from 'react';

import { Confirm } from '../../../components/confirm/confirm';
import { Empty } from '../../../components/empty/empty';
import {
  Notification,
  NotificationProvider,
  useNotify,
} from '../../../components/notification/notification';
import { Actions, Title } from '../../../components/parts/parts';
import {
  Picker,
  PickerGroup,
  PickerItem,
  PickerItemValue,
} from '../../../components/picker/picker';
import { Readout } from '../../../components/readout/readout';
import { Screen } from '../../../components/screen/screen';
import { Tab, TabList, TabPanel, Tabs } from '../../../components/tabs/tabs';
import { ScreenTitle } from '../../../components/text/text';
import { Legend } from '../../../components/window/window';
import { useKeys } from '../../../hooks/use-keys';

interface Item {
  id: string;
  name: string;
  price?: number;
  sell: number;
  note: string;
  soldOut?: boolean;
}

const ITEMS: Item[] = [
  {
    id: 'tonic',
    name: 'Tonic',
    price: 25,
    sell: 12,
    note: 'Heals a little. Tastes of pine.',
  },
  {
    id: 'lantern',
    name: 'Lantern',
    price: 12,
    sell: 6,
    note: 'Lights the way after dark.',
  },
  {
    id: 'rope',
    name: 'Rope',
    price: 45,
    sell: 20,
    note: 'Strong enough for a ferry.',
  },
  {
    id: 'tent',
    name: 'Tent',
    price: 55,
    sell: 25,
    soldOut: true,
    note: 'Sold out. More come in next week.',
  },
  {
    id: 'charm',
    name: 'Lucky charm',
    sell: 8,
    note: 'Wards off one bad turn.',
  },
  {
    id: 'heirloom',
    name: 'Heirloom',
    sell: 90,
    note: 'Someone will want it back.',
  },
];

const STOCK = ITEMS.filter(item => item.price !== undefined);

const PACK_SIZE = 10;

type Pack = Record<string, number>;

const carried = (pack: Pack) =>
  Object.values(pack).reduce((all, held) => all + held, 0);

const TABS = ['Buy', 'Sell'] as const;
type Show = (typeof TABS)[number];

const noop = () => {};

export interface BuyAndSellProps {
  gold?: number;
  pack?: Pack;
  show?: Show;
  notice?: string;
  onLeave?: () => void;
}

/**
 * A shop that buys and sells: the player's gold in sight the whole time,
 * Buy and Sell as the tabs of one window, each a list in columns (Item,
 * Price, Held). A ware out of reach is refused with its words, one not on
 * offer is dimmed, an item the shop would not sell back is asked about,
 * an empty list says why. What a buy or a sale did is a toast on the
 * stage's bottom edge (`Bought a Rope for 45g. 15g left.`), said to a
 * screen reader once, and gone with the player's next key. Put it on a `Stage`
 */
export function BuyAndSell(props: BuyAndSellProps) {
  return (
    <NotificationProvider>
      <Shop {...props} />
    </NotificationProvider>
  );
}

function Shop({
  gold: initialGold = 60,
  pack: initialPack = { tonic: 3, rope: 1, charm: 2, heirloom: 1 },
  show: initialShow = 'Buy',
  notice,
  onLeave = noop,
}: BuyAndSellProps) {
  const notify = useNotify();
  useEffect(() => {
    if (notice) notify(notice);
  }, [notice, notify]);
  const [gold, setGold] = useState(initialGold);
  const [pack, setPack] = useState(initialPack);
  const [show, setShow] = useState<Show>(initialShow);
  const [after, setAfter] = useState<string>();
  const [asking, setAsking] = useState<Item | null>(null);
  useKeys({ Escape: onLeave });

  const full = carried(pack) >= PACK_SIZE;
  const sellable = ITEMS.filter(item => (pack[item.id] ?? 0) > 0);

  const buy = (item: Item) => {
    setGold(left => left - item.price!);
    setPack(all => ({ ...all, [item.id]: (all[item.id] ?? 0) + 1 }));
    notify(
      `Bought a ${item.name} for ${item.price}g. ${gold - item.price!}g left.`,
    );
  };
  const sell = (item: Item) => {
    setGold(left => left + item.sell);
    setPack(all => ({ ...all, [item.id]: all[item.id]! - 1 }));
    if (pack[item.id] === 1) {
      const at = sellable.indexOf(item);
      setAfter((sellable[at + 1] ?? sellable[at - 1])?.id);
    }
    notify(`Sold a ${item.name} for ${item.sell}g. ${gold + item.sell}g left.`);
  };

  return (
    <>
      <Screen>
        <ScreenTitle>Shop</ScreenTitle>
        {/* The notification says the gold left: the readout stays quiet */}
        <Readout value={gold} silent className="self-center">
          Gold
        </Readout>
        <Tabs
          keys="arrows"
          value={show}
          onValueChange={value => {
            setShow(value as Show);
            setAfter(undefined);
          }}
        >
          <TabList aria-label="Shop">
            {TABS.map(value => (
              <Tab key={value} value={value}>
                {value}
              </Tab>
            ))}
          </TabList>
          {/* A panel for each tab, all there at once: the window takes the size of the larger and keeps it */}
          {TABS.map(tab => (
            <TabPanel key={tab} value={tab}>
              <Title>{tab === 'Buy' ? 'Wares' : 'Your pack'}</Title>
              <Actions>
                {tab === 'Sell' && sellable.length === 0 ? (
                  <Empty why="Nothing to sell. Your pack is empty.">
                    <Picker>
                      <PickerGroup>
                        <PickerItem id="back" variant="back" onSelect={onLeave}>
                          Back to village
                        </PickerItem>
                      </PickerGroup>
                    </Picker>
                  </Empty>
                ) : (
                  <Picker
                    key={tab === 'Sell' ? `Sell-${sellable.length}` : 'Buy'}
                    initial={tab === 'Sell' ? after : undefined}
                    columns={['Item', 'Price', 'Held']}
                    position
                  >
                    {tab === 'Buy'
                      ? STOCK.map(item => {
                          const short = item.soldOut ? 0 : item.price! - gold;
                          const reason =
                            short > 0
                              ? `Not enough gold: ${short}g short.`
                              : full
                                ? 'Your pack is full: sell something first.'
                                : undefined;
                          return (
                            <PickerItem
                              key={item.id}
                              id={item.id}
                              // Not on offer at all is `disabled`, not a refusal
                              disabled={item.soldOut}
                              refusal={item.soldOut ? undefined : reason}
                              note={
                                short > 0
                                  ? `${item.note} ${short}g short.`
                                  : item.note
                              }
                              onSelect={() => buy(item)}
                            >
                              {item.name}
                              <PickerItemValue
                                variant={short > 0 ? 'short' : undefined}
                              >
                                {item.price}g
                              </PickerItemValue>
                              <PickerItemValue>
                                {pack[item.id] ?? 0}
                              </PickerItemValue>
                            </PickerItem>
                          );
                        })
                      : sellable.map(item => (
                          <PickerItem
                            key={item.id}
                            id={item.id}
                            note={item.note}
                            onSelect={() =>
                              item.price === undefined
                                ? setAsking(item)
                                : sell(item)
                            }
                          >
                            {item.name}
                            <PickerItemValue>{item.sell}g</PickerItemValue>
                            <PickerItemValue>{pack[item.id]}</PickerItemValue>
                          </PickerItem>
                        ))}
                    <PickerGroup pinned="bottom">
                      <PickerItem id="back" variant="back" onSelect={onLeave}>
                        Back to village
                      </PickerItem>
                    </PickerGroup>
                  </Picker>
                )}
              </Actions>
              <Legend
                keys={
                  tab === 'Sell' && sellable.length === 0
                    ? [
                        ['←→', 'buy · sell'],
                        ['Esc', 'back'],
                      ]
                    : [
                        ['↑↓', 'choose'],
                        ['←→', 'buy · sell'],
                        ['Enter', tab === 'Buy' ? 'buy' : 'sell'],
                        ['Esc', 'back'],
                      ]
                }
                touch="Tap a line or a tab"
              />
            </TabPanel>
          ))}
        </Tabs>
      </Screen>
      <Notification />
      {/* Over the stage, not in the screen's column */}
      {asking && (
        <Confirm
          title={`Sell the ${asking.name}?`}
          confirm={`Sell the ${asking.name}`}
          cancel="Keep it"
          onConfirm={() => {
            sell(asking);
            setAsking(null);
          }}
          onCancel={() => setAsking(null)}
        >
          {`The shop does not sell it back. It pays ${asking.sell}g.`}
        </Confirm>
      )}
    </>
  );
}
