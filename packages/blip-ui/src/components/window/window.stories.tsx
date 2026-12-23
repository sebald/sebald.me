import type { Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import { AMenu as AMenuExample } from './examples/a-menu';
import { OnTheStage as OnTheStageExample } from './examples/on-the-stage';
import { TitleMenu } from './examples/title-menu';
import { WithLegend as WithLegendExample } from './examples/with-legend';
import { Window } from './window';

const meta = {
  title: 'Components/Window',
  component: Window,
  args: {
    size: 'default',
    children: "Great idea! I've put it on the roadmap. Q4. Of next year.",
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['default', 'large'],
      table: { defaultValue: { summary: 'default' } },
    },
    children: { control: 'text' },
  },
  decorators: [
    Story => (
      <div className="w-[calc(var(--px)*200)] max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Window>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid w-max grid-cols-[auto_auto] items-start gap-section tall:grid-cols-1">
      <TitleMenu size="default" />
      <TitleMenu size="large" />
    </div>
  ),
};

export const WithLegend: Story = {
  render: args => <WithLegendExample {...args} />,
};

export const OnTheStage: Story = {
  parameters: { controls: { disable: true } },
  render: () => <OnTheStageExample />,
};

export const AMenu: Story = {
  parameters: { controls: { disable: true } },
  render: () => <AMenuExample />,
};

export const ATitleMenu: Story = {
  parameters: { controls: { disable: true } },
  decorators: onAStage,
  render: () => (
    <div className="absolute inset-x-0 top-[calc(var(--px)*60)] mx-auto w-max">
      <TitleMenu />
    </div>
  ),
};
