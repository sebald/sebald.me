import type { Meta, StoryObj } from '@storybook/react-vite';

import { Actions, Content, Title } from '../parts/parts';
import { Picker, PickerGroup, PickerItem } from '../picker/picker';
import { Text } from '../text/text';
import { Legend, Window } from '../window/window';
import { Empty } from './empty';
import { NoQuests as NoQuestsExample } from './examples/no-quests';

const noop = () => {};

const meta = {
  title: 'Components/Empty',
  component: Empty,
  args: { children: null },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof Empty>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The line that says why, and the way back: a menu's list with no rows */
export const Default: Story = {
  render: args => (
    <Window>
      <Title>Your pack</Title>
      <Actions>
        <Empty {...args}>
          <Text>Nothing to sell. Your pack is empty.</Text>
          <Picker>
            <PickerGroup>
              <PickerItem id="back" variant="back" onSelect={noop}>
                Back
              </PickerItem>
            </PickerGroup>
          </Picker>
        </Empty>
      </Actions>
      <Legend
        keys={[
          ['Enter', 'back'],
          ['Esc', 'back'],
        ]}
        touch="Tap Back"
      />
    </Window>
  ),
};

/** Lines only, in the `Content` of a window that takes no input: the reason alone, and with what fills it */
export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-wrap items-start gap-section">
      <Window>
        <Title>Log</Title>
        <Content>
          <Empty>
            <Text>Nothing has happened yet.</Text>
          </Empty>
        </Content>
      </Window>
      <Window>
        <Title>Party</Title>
        <Content>
          <Empty>
            <Text>No one has joined you.</Text>
            <Text size="small">Meet people on the road to ask them along.</Text>
          </Empty>
        </Content>
      </Window>
    </div>
  ),
};

/** A quest log with nothing in it: why, what fills it, and a way on beside Back */
export const NoQuests: Story = {
  parameters: { controls: { disable: true } },
  render: () => <NoQuestsExample />,
};
