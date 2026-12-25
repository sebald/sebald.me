import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef } from 'react';

import { Stage, onAStage } from '../../../.storybook/stage';
import { Content, Title } from '../parts/parts';
import { Readout } from '../readout/readout';
import { Screen } from '../screen/screen';
import { Window } from '../window/window';
import { BoughtARope as BoughtARopeExample } from './examples/bought-a-rope';
import { NewsInTurn as NewsInTurnExample } from './examples/news-in-turn';
import { RefusedSeat as RefusedSeatExample } from './examples/refused-seat';
import { Notification, NotificationProvider, useNotify } from './notification';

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

const Says = ({ words }: { words: string }) => {
  const notify = useNotify();
  useEffect(() => notify(words), [notify, words]);
  return null;
};

/** A square pressed at one spot of the stage, and why it was refused */
const Pressed = ({ spot, words }: { spot: string; words: string }) => {
  const notify = useNotify();
  const at = useRef<HTMLSpanElement>(null);
  useEffect(
    () => notify(words, { variant: 'refusal', at: at.current }),
    [notify, words],
  );
  return (
    <span
      ref={at}
      className={`absolute size-[calc(var(--px)*32)] bg-(--bui-surface-light) ${spot}`}
    />
  );
};

const RefusedAtTheEdge = () => {
  const notify = useNotify();
  useEffect(
    () => notify('Pick someone from the cast first.', { variant: 'refusal' }),
    [notify],
  );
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

export const Refusal: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-wrap gap-section">
      {[
        { spot: 'top-1/2 left-1/2', words: 'Nobody sits on a desk.' },
        { spot: 'top-0 left-0', words: 'Jo is already in this row.' },
        {
          spot: 'right-0 bottom-(--bui-bar)',
          words: 'The permanent marker is here. Pick a face to move someone.',
        },
      ].map(({ spot, words }) => (
        <Stage key={spot}>
          <NotificationProvider>
            <Pressed spot={spot} words={words} />
            <Notification />
          </NotificationProvider>
        </Stage>
      ))}
      <Stage>
        <NotificationProvider>
          <Screen>
            <Pack />
          </Screen>
          <RefusedAtTheEdge />
          <Notification />
        </NotificationProvider>
      </Stage>
    </div>
  ),
};

export const RefusedSeat: Story = {
  name: 'Refused seat',
  tags: ['no-vrt'],
  parameters: { controls: { disable: true } },
  decorators: onAStage,
  render: () => <RefusedSeatExample />,
};
