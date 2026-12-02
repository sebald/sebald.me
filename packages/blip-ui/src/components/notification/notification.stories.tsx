import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect } from 'react';

import { Stage, onAStage } from '../../../.storybook/stage';
import { Content, Title } from '../parts/parts';
import { Readout } from '../readout/readout';
import { Screen } from '../screen/screen';
import { Window } from '../window/window';
import { BoughtARope as BoughtARopeExample } from './examples/bought-a-rope';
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

/** The place under a window, with a message in it */
export const Default: Story = {
  decorators: onAStage,
  render: args => (
    <NotificationProvider>
      <Screen>
        <Pack />
        <Says words="Bought a Rope for 45g." />
        <Notification {...args} />
      </Screen>
    </NotificationProvider>
  ),
};

/** The place with nothing to say, which keeps its line, and with a message */
export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-wrap gap-section">
      {[undefined, 'Bought a Rope for 45g.'].map(words => (
        <Stage key={words ?? 'empty'}>
          <NotificationProvider>
            <Screen>
              <Pack />
              {words && <Says words={words} />}
              <Notification />
            </Screen>
          </NotificationProvider>
        </Stage>
      ))}
    </div>
  ),
};

/** Buying a ware says so under the window; the next key takes it away */
export const BoughtARope: Story = {
  name: 'Bought a Rope',
  parameters: { controls: { disable: true } },
  decorators: onAStage,
  render: () => <BoughtARopeExample />,
};
