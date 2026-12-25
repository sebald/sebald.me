import type { Meta, StoryObj } from '@storybook/react-vite';

import { Fitted as FittedExample } from './examples/fitted';
import { Stage } from './stage';

const meta = {
  title: 'Components/Stage',
  component: Stage,
  args: {
    width: 320,
    height: 214,
    lift: 0,
    bar: 52,
    label: 'Stage',
  },
  argTypes: {
    scale: { control: { type: 'number', min: 1, max: 4, step: 0.5 } },
    width: {
      control: 'number',
      table: { defaultValue: { summary: '320' } },
    },
    height: {
      control: 'number',
      table: { defaultValue: { summary: '214' } },
    },
    lift: { control: 'number', table: { defaultValue: { summary: '0' } } },
    bar: { control: 'number', table: { defaultValue: { summary: '52' } } },
    crop: { control: 'number', table: { defaultValue: { summary: '0' } } },
    fill: { control: { type: 'number', min: 3, max: 6, step: 1 } },
    turned: { control: false },
  },
} satisfies Meta<typeof Stage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  decorators: [
    Story => (
      <div className="w-[calc(var(--px)*320)] max-w-none">
        <Story />
      </div>
    ),
  ],
  render: (args, { globals }) => (
    <FittedExample {...args} scale={args.scale ?? Number(globals.scale ?? 3)} />
  ),
};

export const Fitted: Story = {
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
  render: () => <FittedExample />,
};

/** Small only in a small window: `stage.spec.ts` opens it in one */
export const Small: Story = {
  tags: ['no-vrt'],
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
  render: () => <FittedExample tallWhenSmall />,
};

/** Larger only in a large window: `stage.spec.ts` opens it in several */
export const Filled: Story = {
  tags: ['no-vrt'],
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
  render: () => <FittedExample tallWhenSmall fill={4} />,
};

/**
 * As large as the window it is in: `stage.spec.ts` opens it in several, and
 * at a fixed scale. The crop shows only where the stage is not the window's
 */
export const WholeWindow: Story = {
  tags: ['no-vrt'],
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
  render: ({ scale }) => (
    <FittedExample tallWhenSmall fill={4} wholeWindow crop={20} scale={scale} />
  ),
};

/**
 * Up to the window's edges, with a wide stage of its own smallest size:
 * `stage.spec.ts` opens it in several
 */
export const ToTheEdges: Story = {
  tags: ['no-vrt'],
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
  render: () => (
    <FittedExample
      fill={10}
      wholeWindow
      gutter={0}
      wide={{ width: 400, height: 214 }}
    />
  ),
};
