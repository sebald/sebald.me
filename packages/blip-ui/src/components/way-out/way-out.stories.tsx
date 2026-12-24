import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';
import { type ReactNode, useState } from 'react';

import { Stage, onAStage } from '../../../.storybook/stage';
import { Controls } from '../controls/controls';
import { HeroSheet } from '../form/examples/hero-sheet';
import { Screen } from '../screen/screen';
import { Text } from '../text/text';
import { Window } from '../window/window';
import { AskedFirst as AskedFirstExample } from './examples/asked-first';
import { UnderAList as UnderAListExample } from './examples/under-a-list';
import { UnderALongList as UnderALongListExample } from './examples/under-a-long-list';
import { UnderTabs as UnderTabsExample } from './examples/under-tabs';
import { UnderTwoLists as UnderTwoListsExample } from './examples/under-two-lists';
import { WayOut } from './way-out';

const inAScreen: Decorator = Story => (
  <>
    <Screen>
      <Window>
        <Text>What the screen holds.</Text>
      </Window>
      <Story />
    </Screen>
    <Controls />
  </>
);

const meta = {
  title: 'Components/WayOut',
  component: WayOut,
  args: { children: 'Main menu', onSelect: () => {} },
  argTypes: { children: { control: 'text' }, onSelect: { control: false } },
} satisfies Meta<typeof WayOut>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { decorators: [inAScreen, ...onAStage] };

export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-wrap gap-section">
      {['Inn', 'The long road to the harbour'].map(place => (
        <Stage key={place}>
          <Screen>
            <Window>
              <Text>The window above it.</Text>
            </Window>
            <WayOut onSelect={() => {}}>{place}</WayOut>
          </Screen>
          <Controls />
        </Stage>
      ))}
    </div>
  ),
};

/** How often the screen was left, for a screen reader and the specs */
const Counted = ({
  children,
}: {
  children: (leave: () => void) => ReactNode;
}) => {
  const [left, setLeft] = useState(0);
  return (
    <>
      {children(() => setLeft(times => times + 1))}
      <output className="sr-only">{`Left ${left} times`}</output>
    </>
  );
};

export const UnderAList: Story = {
  name: 'Under a list',
  decorators: onAStage,
  parameters: { controls: { disable: true } },
  render: () => (
    <Counted>{leave => <UnderAListExample onLeave={leave} />}</Counted>
  ),
};

export const UnderALongList: Story = {
  name: 'Under a long list',
  decorators: onAStage,
  parameters: { controls: { disable: true } },
  render: () => <UnderALongListExample />,
};

/** For the specs: a list that says its position keeps its size with few rows */
export const AShortList: Story = {
  name: 'A short list with its position',
  tags: ['no-vrt', '!autodocs'],
  decorators: onAStage,
  parameters: { controls: { disable: true } },
  render: () => <UnderALongListExample letters={['Letter 1']} />,
};

/** For the specs: no list for the arrows to come from, one group in the middle */
export const UnderAForm: Story = {
  name: 'Under a form',
  tags: ['no-vrt', '!autodocs'],
  decorators: onAStage,
  parameters: { controls: { disable: true } },
  render: () => (
    <Screen variant="centered">
      <HeroSheet />
      <WayOut onSelect={() => {}}>Village</WayOut>
    </Screen>
  ),
};

export const UnderTabs: Story = {
  name: 'Under tabs',
  decorators: onAStage,
  parameters: { controls: { disable: true } },
  render: () => (
    <Counted>{leave => <UnderTabsExample onLeave={leave} />}</Counted>
  ),
};

export const UnderTwoLists: Story = {
  name: 'Under two lists',
  // As Screen's own: two menus have no room for their words at 1x
  tags: ['no-vrt-1x'],
  decorators: onAStage,
  parameters: { controls: { disable: true } },
  render: () => (
    <Counted>{leave => <UnderTwoListsExample onLeave={leave} />}</Counted>
  ),
};

export const AskedFirst: Story = {
  name: 'Asked first',
  decorators: onAStage,
  parameters: { controls: { disable: true } },
  render: () => (
    <Counted>{leave => <AskedFirstExample onLeave={leave} />}</Counted>
  ),
};
