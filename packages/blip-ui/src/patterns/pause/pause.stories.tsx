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

/** Counted on the page, for the keys tests: the game's own clock and run */
const count = (name: string) => () => {
  const root = document.documentElement;
  root.dataset[name] = String(Number(root.dataset[name] ?? 0) + 1);
};

/** Over the camp: Resume first, a few options, the controls, Leave the run last */
export const PauseMenu: Story = {
  name: 'Pause menu',
  // A screen on a whole stage has no room for its words at 1x, which a
  // game never shows (under `MIN_SCALE`, 2.25)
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

/** Leave the run picked: the question names what is lost, the safe answer first */
export const LeavingTheRun: Story = {
  name: 'Leaving the run',
  tags: ['no-vrt-1x'],
  render: () => <PauseMenuExample paused />,
  // As a player does it: Leave the run, picked
  play: async ({ canvasElement }) => {
    await userEvent.click(
      await within(canvasElement).findByRole('button', {
        name: 'Leave the run',
      }),
    );
  },
};

/** Not paused yet: the camp, and Esc or the Pause button to open it */
export const Camp: Story = {
  render: () => (
    <PauseMenuExample
      onPause={count('paused')}
      onResume={count('resumed')}
      onLeaveRun={count('left')}
    />
  ),
};
