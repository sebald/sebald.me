import type { Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import { FormWindow as FormWindowExample } from './examples/form-window';

const meta = {
  title: 'Patterns/Form window',
  parameters: { controls: { disable: true } },
  decorators: onAStage,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** A hero's name and options before a run, in one form window */
export const FormWindow: Story = {
  name: 'Form window',
  // A screen on a whole stage has no room for its words at 1x, which a
  // game never shows (under `MIN_SCALE`, 2.25)
  tags: ['no-vrt-1x'],
  render: () => <FormWindowExample />,
};
