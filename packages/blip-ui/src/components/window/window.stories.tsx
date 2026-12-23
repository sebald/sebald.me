import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import { Picker, PickerItem } from '../picker/picker';
import { AMenu as AMenuExample } from './examples/a-menu';
import { OnTheStage as OnTheStageExample } from './examples/on-the-stage';
import { Opening as OpeningExample } from './examples/opening';
import { TitleMenu } from './examples/title-menu';
import { WithLegend as WithLegendExample } from './examples/with-legend';
import { Legend, Window, type WindowProps } from './window';

/** A window alone, in a box as narrow as a small panel */
const narrow: Decorator[] = [
  Story => (
    <div className="w-[calc(var(--px)*200)] max-w-full">
      <Story />
    </div>
  ),
];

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
} satisfies Meta<typeof Window>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { decorators: narrow };

const Menu = ({ size }: Pick<WindowProps, 'size'>) => (
  <Window size={size}>
    <Picker label={`Menu, ${size}`}>
      <PickerItem id="continue" onSelect={() => {}}>
        Continue
      </PickerItem>
      <PickerItem id="new" onSelect={() => {}}>
        New game
      </PickerItem>
    </Picker>
    <Legend keys={[['↑↓', 'choose']]} touch="Tap a line" />
  </Window>
);

export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid w-max grid-cols-[auto_auto] items-start gap-section tall:grid-cols-1">
      <Menu size="default" />
      <Menu size="large" />
    </div>
  ),
};

export const WithLegend: Story = {
  decorators: narrow,
  render: args => <WithLegendExample {...args} />,
};

export const OnTheStage: Story = {
  decorators: narrow,
  parameters: { controls: { disable: true } },
  render: () => <OnTheStageExample />,
};

export const AMenu: Story = {
  decorators: narrow,
  parameters: { controls: { disable: true } },
  render: () => <AMenuExample />,
};

export const ATitleMenu: Story = {
  // A game never shows a stage at 1x (under `MIN_SCALE`, 2.25)
  tags: ['no-vrt-1x'],
  parameters: { controls: { disable: true } },
  decorators: onAStage,
  render: () => (
    <div className="absolute inset-x-0 top-[calc(var(--px)*60)] mx-auto w-max">
      <TitleMenu />
    </div>
  ),
};

export const Opening: Story = {
  // At rest it is a window like the others: what moves is in window-opening.spec.ts
  tags: ['no-vrt'],
  decorators: onAStage,
  parameters: { controls: { disable: true } },
  render: () => <OpeningExample />,
};
