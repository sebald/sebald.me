import type { Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import { SaveOrLoad as SaveOrLoadExample } from './examples/save-or-load';

const meta = {
  title: 'Patterns/Saves',
  parameters: { controls: { disable: true } },
  decorators: onAStage,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const leave = () => {
  const root = document.documentElement;
  root.dataset.left = String(Number(root.dataset.left ?? 0) + 1);
};

export const SaveOrLoad: Story = {
  name: 'Save or load',
  // A screen on a whole stage has no room for its words at 1x, which a
  // game never shows (under `MIN_SCALE`, 2.25)
  tags: ['no-vrt-1x'],
  render: () => <SaveOrLoadExample onLeave={leave} />,
};

export const Loading: Story = {
  name: 'Loading',
  tags: ['no-vrt-1x'],
  render: () => <SaveOrLoadExample mode="Load" />,
};

export const NoSaves: Story = {
  name: 'No saves',
  tags: ['no-vrt-1x'],
  render: () => <SaveOrLoadExample mode="Load" slots={[null, null, null]} />,
};
