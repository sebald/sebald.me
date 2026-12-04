import type { Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import { BuyAndSell as BuyAndSellExample } from './examples/buy-and-sell';

const meta = {
  title: 'Patterns/Shop',
  parameters: { controls: { disable: true } },
  decorators: onAStage,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Leaving counted on the page, for the keys tests */
const leave = () => {
  const root = document.documentElement;
  root.dataset.left = String(Number(root.dataset.left ?? 0) + 1);
};

/** Wares to buy under a tab, what the player can't afford refused in words */
export const BuyAndSell: Story = {
  name: 'Buy and sell',
  // A screen on a whole stage has no room for its words at 1x, which a
  // game never shows (under `MIN_SCALE`, 2.25)
  tags: ['no-vrt-1x'],
  render: () => <BuyAndSellExample onLeave={leave} />,
};

/** A full pack: every ware is refused with its reason, gold or not */
export const PackFull: Story = {
  name: 'Pack full',
  tags: ['no-vrt-1x'],
  render: () => (
    <BuyAndSellExample
      gold={120}
      pack={{ tonic: 3, rope: 1, charm: 4, heirloom: 2 }}
    />
  ),
};

/** Selling with an empty pack: a line says why, and Back stays */
export const NothingToSell: Story = {
  name: 'Nothing to sell',
  tags: ['no-vrt-1x'],
  render: () => <BuyAndSellExample show="Sell" pack={{}} />,
};

/** Just after a buy: the toast on the stage's bottom edge, off the window and the cursor */
export const AfterABuy: Story = {
  name: 'After a buy',
  tags: ['no-vrt-1x'],
  render: () => (
    <BuyAndSellExample
      gold={15}
      pack={{ tonic: 3, rope: 2, charm: 2, heirloom: 1 }}
      notice="Bought a Rope for 45g. 15g left."
    />
  ),
};
