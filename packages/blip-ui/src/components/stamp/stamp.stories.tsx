import type { Meta, StoryObj } from '@storybook/react-vite';
import { Fragment } from 'react';

import { OnAFace as OnAFaceExample } from './examples/on-a-face';
import { Stamp } from './stamp';
import { STAMP_GLYPHS } from './stamp.font';

const meta = {
  title: 'Components/Stamp',
  component: Stamp,
  args: { word: 'SHIPPED', variant: 'danger', size: 'default' },
  argTypes: {
    word: { control: 'text' },
    variant: {
      control: 'inline-radio',
      options: ['danger', 'primary'],
      table: { defaultValue: { summary: 'danger' } },
    },
    size: {
      control: 'inline-radio',
      options: ['default', 'large'],
      table: { defaultValue: { summary: 'default' } },
    },
  },
} satisfies Meta<typeof Stamp>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const VARIANTS = ['danger', 'primary'] as const;
const SIZES = ['default', 'large'] as const;
const WORDS = ['DONE', 'SHIPPED', 'ROOT CAUSE'] as const;
const LETTERS = [STAMP_GLYPHS.slice(0, 13), STAMP_GLYPHS.slice(13)];

/** Each variant and size at three lengths, and every letter of both fonts */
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
      {SIZES.flatMap(size =>
        VARIANTS.flatMap(variant => [
          <span
            key={`${size}-${variant}`}
            className="text-[0.75em] text-(--bui-dim)"
          >
            {size === 'default' ? variant : `${variant}, ${size}`}
          </span>,
          ...WORDS.map(word => (
            <Stamp
              key={`${size}-${variant}-${word}`}
              word={word}
              variant={variant}
              size={size}
            />
          )),
        ]),
      )}
      {SIZES.map(size => (
        <Fragment key={size}>
          <span className="text-[0.75em] text-(--bui-dim)">
            {size === 'default' ? 'letters' : `letters, ${size}`}
          </span>
          <div className="col-span-3 grid gap-2">
            {LETTERS.map(word => (
              <Stamp key={word} word={word} size={size} />
            ))}
          </div>
        </Fragment>
      ))}
    </div>
  ),
};

export const OnAFace: Story = {
  parameters: { controls: { disable: true } },
  render: () => <OnAFaceExample />,
};
