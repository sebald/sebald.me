import type { Meta, StoryObj } from '@storybook/react-vite';

import { AMenu as AMenuExample } from './examples/a-menu';
import { OnTheStage as OnTheStageExample } from './examples/on-the-stage';
import { Opening as OpeningExample } from './examples/opening';
import { WithLegend as WithLegendExample } from './examples/with-legend';
import { Window } from './window';

const meta = {
  title: 'Components/Window',
  component: Window,
  args: {
    children: "Great idea! I've put it on the roadmap. Q4. Of next year.",
  },
  argTypes: {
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

export const Opening: Story = {
  // At rest it is a window like the others: what moves is in window-opening.spec.ts
  tags: ['no-vrt'],
  parameters: { controls: { disable: true } },
  render: () => <OpeningExample />,
};
