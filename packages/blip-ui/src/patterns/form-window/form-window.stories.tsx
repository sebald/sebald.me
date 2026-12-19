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

export const FormWindow: Story = {
  name: 'Form window',
  tags: ['no-vrt-1x'],
  render: () => <FormWindowExample />,
};
