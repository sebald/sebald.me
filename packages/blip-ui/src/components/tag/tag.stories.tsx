import type { Meta, StoryObj } from '@storybook/react-vite';

import { Picker, PickerItem } from '../picker/picker';
import { InventoryTabs as InventoryTabsExample } from './examples/inventory-tabs';
import { Tag } from './tag';

const meta = {
  title: 'Components/Tag',
  component: Tag,
  args: { children: 'New', variant: 'new' },
  argTypes: {
    children: { control: 'text' },
    variant: {
      control: 'inline-radio',
      options: ['new', 'done'],
      table: { defaultValue: { summary: 'new' } },
    },
  },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One tag through the controls */
export const Default: Story = {};

/** Every variant, beside the name it marks */
export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Picker label="Tags" active={false}>
      <PickerItem id="lantern" onSelect={() => {}}>
        Lantern
        <Tag>New</Tag>
      </PickerItem>
      <PickerItem id="cat" onSelect={() => {}}>
        The lost cat
        <Tag variant="done">Done</Tag>
      </PickerItem>
    </Picker>
  ),
};

/** On a tab: the tab gives it its room */
export const InATab: Story = {
  name: 'In a tab',
  parameters: { controls: { disable: true } },
  render: () => <InventoryTabsExample />,
};
