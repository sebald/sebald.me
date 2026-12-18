import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect } from 'react';

import { Stage, onAStage } from '../../../.storybook/stage';
import { Content, Title } from '../parts/parts';
import { Readout } from '../readout/readout';
import { Screen } from '../screen/screen';
import { Window } from '../window/window';
import { BoughtARope as BoughtARopeExample } from './examples/bought-a-rope';
import { NewsInTurn as NewsInTurnExample } from './examples/news-in-turn';
import { Notification, NotificationProvider, useNotify } from './notification';

/** A window for the notification to sit under: what a buy left in the pack */
const Pack = () => (
  <Window>
    <Title>Pack</Title>
    <Content>
      <Readout value={15} silent>
        Gold
      </Readout>
    </Content>
  </Window>
);

/** A story's notification, already there: says its words once it is mounted. Only for a story to have a picture; a game calls `notify` from a handler */
const Says = ({ words }: { words: string }) => {
  const notify = useNotify();
  useEffect(() => notify(words), [notify, words]);
  return null;
};

const meta = {
  title: 'Components/Notification',
  component: Notification,
  args: {},
  argTypes: { className: { control: 'text' } },
} satisfies Meta<typeof Notification>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The toast on the stage's bottom edge, under a window */
export const Default: Story = {
  decorators: onAStage,
  render: args => (
    <NotificationProvider>
      <Screen>
        <Pack />
      </Screen>
      <Says words="Bought a Rope for 45g. 15g left." />
      <Notification {...args} />
    </NotificationProvider>
  ),
};

/** Nothing to say, which draws nothing, and a message */
export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-wrap gap-section">
      {[undefined, 'Bought a Rope for 45g. 15g left.'].map(words => (
        <Stage key={words ?? 'empty'}>
          <NotificationProvider>
            <Screen>
              <Pack />
            </Screen>
            {words && <Says words={words} />}
            <Notification />
          </NotificationProvider>
        </Stage>
      ))}
    </div>
  ),
};

/** Buying a ware puts a toast on the stage's edge; the next key takes it away */
export const BoughtARope: Story = {
  name: 'Bought a Rope',
  parameters: { controls: { disable: true } },
  decorators: onAStage,
  render: () => <BoughtARopeExample />,
};

/** Two pieces of news, one notification each, shown in turn */
export const NewsInTurn: Story = {
  name: 'News in turn',
  tags: ['no-vrt'],
  parameters: { controls: { disable: true } },
  decorators: onAStage,
  render: () => <NewsInTurnExample />,
};
