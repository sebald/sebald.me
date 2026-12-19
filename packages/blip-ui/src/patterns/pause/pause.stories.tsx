import type { Meta, StoryObj } from '@storybook/react-vite';
import { userEvent, within } from 'storybook/test';

import { onAStage } from '../../../.storybook/stage';
import { PauseMenu as PauseMenuExample } from './examples/pause-menu';

const meta = {
  title: 'Patterns/Pause',
  parameters: { controls: { disable: true } },
  decorators: onAStage,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const count = (name: string) => () => {
  const root = document.documentElement;
  root.dataset[name] = String(Number(root.dataset[name] ?? 0) + 1);
};

export const PauseMenu: Story = {
  name: 'Pause menu',
  tags: ['no-vrt-1x'],
  render: () => (
    <PauseMenuExample
      paused
      onPause={count('paused')}
      onResume={count('resumed')}
      onLeaveRun={count('left')}
    />
  ),
};

export const LeavingTheRun: Story = {
  name: 'Leaving the run',
  tags: ['no-vrt-1x'],
  render: () => <PauseMenuExample paused />,
  play: async ({ canvasElement }) => {
    await userEvent.click(
      await within(canvasElement).findByRole('button', {
        name: 'Leave the run',
      }),
    );
  },
};

export const Camp: Story = {
  render: () => (
    <PauseMenuExample
      onPause={count('paused')}
      onResume={count('resumed')}
      onLeaveRun={count('left')}
    />
  ),
};
