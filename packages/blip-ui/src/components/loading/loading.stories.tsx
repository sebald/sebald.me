import type { Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import { FullWeek as FullWeekExample } from './examples/full-week';
import { Loading } from './loading';

const meta = {
  title: 'Components/Loading',
  component: Loading,
  decorators: onAStage,
  args: { children: 'Loading' },
  argTypes: {
    children: { control: 'text' },
    picture: { control: false },
  },
} satisfies Meta<typeof Loading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const FullWeek: Story = {
  parameters: { controls: { disable: true } },
  render: () => <FullWeekExample />,
};
