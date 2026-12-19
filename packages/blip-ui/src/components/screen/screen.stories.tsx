import type { Meta, StoryObj } from '@storybook/react-vite';

import { Stage, onAStage } from '../../../.storybook/stage';
import { ScreenTitle, Text } from '../text/text';
import { Window } from '../window/window';
import { LongList as LongListExample } from './examples/long-list';
import { Menu as MenuExample } from './examples/menu';
import { TitleCard as TitleCardExample } from './examples/title-card';
import { TwoLists as TwoListsExample } from './examples/two-lists';
import { Screen } from './screen';

const meta = {
  title: 'Components/Screen',
  component: Screen,
  args: {
    variant: 'default',
    children: (
      <>
        <ScreenTitle blurb="Say what the screen is for.">Screen</ScreenTitle>
        <Window>
          <Text>What the screen holds, as a column.</Text>
        </Window>
      </>
    ),
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['default', 'centered', 'split'],
      table: { defaultValue: { summary: 'default' } },
    },
    children: { control: false },
  },
} satisfies Meta<typeof Screen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { decorators: onAStage };

export const Overview: Story = {
  parameters: { controls: { disable: true } },
  decorators: [
    Story => (
      <div className="flex flex-wrap gap-section">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      <Stage>
        <Screen>
          <ScreenTitle blurb="A title, then the column.">Titled</ScreenTitle>
          <Window>
            <Text>The column starts under the title.</Text>
          </Window>
        </Screen>
      </Stage>
      <Stage>
        <Screen>
          <Window>
            <Text>Without a title it starts at the top.</Text>
          </Window>
        </Screen>
      </Stage>
      <Stage>
        <Screen variant="centered">
          <Window>
            <Text>One group in the middle.</Text>
          </Window>
        </Screen>
      </Stage>
      <Stage>
        <Screen variant="split">
          <Window>
            <Text>Two windows: this one first,</Text>
          </Window>
          <Window>
            <Text>this one beside it, or under it upright.</Text>
          </Window>
        </Screen>
      </Stage>
    </>
  ),
};

export const Menu: Story = {
  decorators: onAStage,
  parameters: { controls: { disable: true } },
  render: () => <MenuExample />,
};

export const LongList: Story = {
  decorators: onAStage,
  parameters: { controls: { disable: true } },
  render: () => <LongListExample />,
};

export const TwoLists: Story = {
  name: 'Two lists',
  // Two menus across a whole stage have no room for their words at 1x,
  // which a game never shows (under `MIN_SCALE`, 2.25, the stage asks for
  // a bigger window): `screen-split`'s spec checks it at 2.25 instead
  tags: ['no-vrt-1x'],
  decorators: onAStage,
  parameters: { controls: { disable: true } },
  render: () => <TwoListsExample />,
};

export const TitleCard: Story = {
  decorators: onAStage,
  parameters: { controls: { disable: true } },
  render: () => <TitleCardExample />,
};
