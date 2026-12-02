import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';

import { Pixels, usePixels } from '../../providers/pixels';
import { Confirm } from './confirm';
import { EraseSave as EraseSaveExample } from './examples/erase-save';

const noop = () => {};

/** A stage to cover, in stage pixels; at least as big in em as its text needs (text has a floor, so at 1x it needs more room than the stage pixels give) */
const Stage = ({ children }: { children: ReactNode }) => {
  const pixels = usePixels();
  return (
    <Pixels
      {...pixels}
      className="bg-(--bui-ground)"
      style={{
        width: `max(calc(var(--px) * 320), 30em)`,
        height: `max(calc(var(--px) * ${pixels.tall ? 400 : 140}), 14em)`,
      }}
    >
      <p className="m-0 p-3 text-(--bui-text)">
        The screen behind: the menu the question came from, dimmed.
      </p>
      {children}
    </Pixels>
  );
};

const meta = {
  title: 'Components/Confirm',
  component: Confirm,
  args: {
    title: 'Erase the save?',
    children: 'This deletes your run and 2 shipped roles, for good.',
    confirm: 'Erase save',
    cancel: 'Cancel',
    onConfirm: noop,
    onCancel: noop,
  },
  argTypes: {
    title: { control: 'text' },
    children: { control: 'text' },
    confirm: { control: 'text' },
    cancel: {
      control: 'text',
      table: { defaultValue: { summary: 'Cancel' } },
    },
    onConfirm: { control: false },
    onCancel: { control: false },
  },
  decorators: [
    Story => (
      <Stage>
        <Story />
      </Stage>
    ),
  ],
} satisfies Meta<typeof Confirm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Over a stage: dimmed, the safe option first, with the cursor on it, Escape cancels */
export const Default: Story = {};

/** The button that asks: Erase save opens the question, Cancel or Escape closes it */
export const EraseSave: Story = {
  tags: ['no-vrt'],
  parameters: { controls: { disable: true } },
  render: () => <EraseSaveExample onErase={noop} />,
};
