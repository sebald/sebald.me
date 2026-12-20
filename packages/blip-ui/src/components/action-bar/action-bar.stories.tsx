import type { Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import { Pixels } from '../../providers/pixels';
import { ActionBar, ActionBarButton, ActionBarToggle } from './action-bar';
import { BoardActions as BoardActionsExample } from './examples/board-actions';

const Every = ({ last = 'statements' }: { last?: 'statements' | 'file' }) => (
  <ActionBar aria-label="Actions">
    <ActionBarButton icon="undo" label="Undo" keys="U" />
    <ActionBarButton icon="redo" label="Redo" keys="R" disabled />
    <ActionBarToggle
      icon="notes"
      label="Notes"
      keys="N"
      pressed
      onPressedChange={() => {}}
    />
    <ActionBarButton icon="hint" label="Hint" keys="H" />
    {last === 'statements' ? (
      <ActionBarButton icon="list" label="Statements" keys="S" />
    ) : (
      <ActionBarButton icon="list" label="File postmortem" keys="F" />
    )}
  </ActionBar>
);

const meta = {
  title: 'Components/ActionBar',
  component: ActionBar,
  decorators: [
    Story => (
      <div className="p-edge">
        <Story />
      </div>
    ),
    ...onAStage,
  ],
  args: { 'aria-label': 'Actions', children: null },
  argTypes: {
    'aria-label': { control: 'text' },
    children: { control: false },
  },
} satisfies Meta<typeof ActionBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: args => (
    <ActionBar {...args}>
      <ActionBarButton icon="undo" label="Undo" keys="U" />
      <ActionBarToggle
        icon="notes"
        label="Notes"
        keys="N"
        pressed={false}
        onPressedChange={() => {}}
      />
      <ActionBarButton icon="hint" label="Hint" keys="H" />
    </ActionBar>
  ),
};

/**
 * Every icon and state, a button, a disabled one and a toggle that is on,
 * side by side as on the wide stage and across a phone held upright, where
 * each button takes its share of the width, its icon over its label; and
 * held upright with a long label, which wraps
 */
export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col items-start gap-section">
      <Every />
      <Pixels
        scale={1}
        tall
        className="w-[320px] border-t border-(--bui-frame-dim) bg-(--bui-ground)"
      >
        <Every />
      </Pixels>
      <Pixels
        scale={1}
        tall
        className="w-[320px] border-t border-(--bui-frame-dim) bg-(--bui-ground)"
      >
        <Every last="file" />
      </Pixels>
    </div>
  ),
};

export const BoardActions: Story = {
  parameters: { controls: { disable: true } },
  render: () => <BoardActionsExample />,
};
