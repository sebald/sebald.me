import type { Meta, StoryObj } from '@storybook/react-vite';

import { OnAFace as OnAFaceExample } from './examples/on-a-face';
import { Stamp } from './stamp';
import { STAMP_GLYPHS } from './stamp.font';

const meta = {
  title: 'Components/Stamp',
  component: Stamp,
  args: { word: 'SHIPPED', variant: 'danger' },
  argTypes: {
    word: { control: 'text' },
    variant: {
      control: 'inline-radio',
      options: ['danger', 'primary'],
      table: { defaultValue: { summary: 'danger' } },
    },
  },
} satisfies Meta<typeof Stamp>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const VARIANTS = ['danger', 'primary'] as const;
const WORDS = ['DONE', 'SHIPPED', 'FLAWLESS'] as const;

/** Each variant at three lengths, and every letter of the font */
export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid w-fit grid-cols-[auto_repeat(3,auto)] items-end gap-x-8 gap-y-6">
      <span />
      {WORDS.map(word => (
        <span key={word} className="text-[0.75em] text-(--bui-dim)">
          {word.length} letters
        </span>
      ))}
      {VARIANTS.flatMap(variant => [
        <span key={variant} className="text-[0.75em] text-(--bui-dim)">
          {variant}
        </span>,
        ...WORDS.map(word => (
          <Stamp key={`${variant}-${word}`} word={word} variant={variant} />
        )),
      ])}
      <span className="text-[0.75em] text-(--bui-dim)">letters</span>
      <Stamp word={STAMP_GLYPHS} className="col-span-3" />
    </div>
  ),
};

export const OnAFace: Story = {
  parameters: { controls: { disable: true } },
  render: () => <OnAFaceExample />,
};
