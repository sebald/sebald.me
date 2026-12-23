import type { Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import { TALL_MIN_SCALE } from '../../foundations/scale';
import { Pixels } from '../../providers/pixels';
import { MenuItem } from '../menu/menu';
import {
  ActionBar,
  ActionBarButton,
  ActionBarGroup,
  ActionBarMenu,
  ActionBarPrimary,
  ActionBarToggle,
} from './action-bar';
import { BoardActions as BoardActionsExample } from './examples/board-actions';
import { MainStep as MainStepExample } from './examples/main-step';
import { ToolsAlone as ToolsAloneExample } from './examples/tools-alone';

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
      <ActionBarButton icon="file" label="File postmortem" keys="F" />
    )}
  </ActionBar>
);

const Tools = () => (
  <>
    <ActionBarGroup>
      <ActionBarButton icon="undo" label="Undo" keys="U" />
      <ActionBarButton icon="redo" label="Redo" keys="R" disabled />
    </ActionBarGroup>
    <ActionBarGroup>
      <ActionBarToggle
        icon="notes"
        label="Notes"
        keys="N"
        pressed
        onPressedChange={() => {}}
      />
      <ActionBarButton icon="hint" label="Hint" keys="H" />
    </ActionBarGroup>
    <ActionBarGroup>
      <ActionBarMenu label="More">
        <MenuItem>Leave</MenuItem>
      </ActionBarMenu>
    </ActionBarGroup>
  </>
);

const meta = {
  title: 'Components/ActionBar',
  component: ActionBar,
  // The wide row has no room for its words on a stage at 1x, which a game
  // never shows (under `MIN_SCALE`, 2.25)
  tags: ['no-vrt-1x'],
  decorators: [
    Story => (
      <div className="p-edge">
        <Story />
      </div>
    ),
    ...onAStage,
  ],
  args: { 'aria-label': 'Actions', children: null, variant: 'plain' },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['plain', 'framed'],
      table: { defaultValue: { summary: 'plain' } },
    },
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
 * side by side as on the wide stage and across the narrowest phone held
 * upright (320 stage pixels at `TALL_MIN_SCALE`), where
 * each button takes its share of the width, its icon over its label; and
 * held upright with a long label, which wraps. Then framed, without a main
 * step and with one (`MainStep` shows it waiting)
 */
export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col items-start gap-section">
      <Every />
      <Pixels
        scale={TALL_MIN_SCALE}
        tall
        className="w-[352px] border-t border-(--bui-frame-dim) bg-(--bui-ground)"
      >
        <Every />
      </Pixels>
      <Pixels
        scale={TALL_MIN_SCALE}
        tall
        className="w-[352px] border-t border-(--bui-frame-dim) bg-(--bui-ground)"
      >
        <Every last="file" />
      </Pixels>
      <ActionBar variant="framed" aria-label="Actions">
        <Tools />
      </ActionBar>
      <ActionBar variant="framed" aria-label="Actions">
        <Tools />
        <ActionBarPrimary label="File postmortem" reason="3 of 6 placed" />
      </ActionBar>
    </div>
  ),
};

export const BoardActions: Story = {
  parameters: { controls: { disable: true } },
  render: () => <BoardActionsExample />,
};

export const MainStep: Story = {
  name: 'Main step',
  parameters: { controls: { disable: true } },
  render: () => <MainStepExample />,
};

export const ToolsAlone: Story = {
  name: 'Tools alone',
  parameters: { controls: { disable: true } },
  render: () => <ToolsAloneExample />,
};
