import type { Meta, StoryObj } from '@storybook/react-vite';

import { Heading, ScreenTitle, Text } from './text';

const meta = {
  title: 'Components/Text',
  component: Text,
  args: { children: 'Pick your counter.', variant: 'hint', size: 'default' },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['hint', 'statement', 'call'],
      table: { defaultValue: { summary: 'hint' } },
    },
    size: {
      control: 'inline-radio',
      options: ['default', 'small'],
      table: { defaultValue: { summary: 'default' } },
    },
    children: { control: 'text' },
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A line through the controls */
export const Default: Story = {};

const Label = ({ children }: { children: string }) => (
  <span className="text-[0.75em] text-(--bui-dim)">{children}</span>
);

/** The letters by role side by side: a heading, every variant of Text and its small size, a screen's title */
export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid w-[calc(var(--px)*260)] max-w-full grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-3">
      <Label>Heading</Label>
      <Heading>Your run as the PM</Heading>
      <Label>hint</Label>
      <Text>Pick your counter.</Text>
      <Label>hint, small</Label>
      <Text size="small">Whose side are you on today?</Text>
      <Label>statement</Label>
      <Text variant="statement">Nothing to sell. Your pack is empty.</Text>
      <Label>call</Label>
      <Text variant="call">Press Enter to play</Text>
      <Label>ScreenTitle</Label>
      {/* Its top, the bitmap letters (18 stage pixels) and the blurb under them */}
      <div className="relative h-[calc(var(--px)*26+var(--bui-px)*2+1.5em)]">
        <ScreenTitle blurb="Whose side are you on today?">
          Pick a role
        </ScreenTitle>
      </div>
    </div>
  ),
};
