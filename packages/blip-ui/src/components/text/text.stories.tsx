import type { Meta, StoryObj } from '@storybook/react-vite';

import { Heading, ScreenTitle, Text } from './text';

const meta = {
  title: 'Components/Text',
  component: Text,
  args: {
    children: 'Pick your counter.',
    variant: 'hint',
    size: 'default',
    ground: 'window',
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['hint', 'call'],
      table: { defaultValue: { summary: 'hint' } },
    },
    size: {
      control: 'inline-radio',
      options: ['default', 'small', 'large'],
      table: { defaultValue: { summary: 'default' } },
    },
    ground: {
      control: 'inline-radio',
      options: ['window', 'picture'],
      table: { defaultValue: { summary: 'window' } },
    },
    children: { control: 'text' },
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const Label = ({ children }: { children: string }) => (
  <span className="text-[0.75em] text-(--bui-dim)">{children}</span>
);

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
      <Label>call</Label>
      <Text variant="call">Press Enter to play</Text>
      <Label>call, large</Label>
      <Text variant="call" size="large">
        Press Enter to play
      </Text>
      <Label>on a picture</Label>
      <div className="grid justify-items-start gap-related bg-(--bui-paper) p-window">
        <Text ground="picture">Pick your counter.</Text>
        <Text variant="call" ground="picture">
          Press any key to skip
        </Text>
      </div>
      <Label>ScreenTitle</Label>
      <div className="relative h-[calc(var(--px)*26+var(--bui-px)*2+1.5em)]">
        <ScreenTitle blurb="Whose side are you on today?">
          Pick a role
        </ScreenTitle>
      </div>
    </div>
  ),
};
