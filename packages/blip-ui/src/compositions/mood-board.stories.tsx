import type { Meta, StoryObj } from '@storybook/react-vite';

import { Pixels, usePixels } from '../providers/pixels';
import { MoodBoard as Board } from './mood-board';

const meta = {
  title: 'Compositions/Mood board',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const Sheet = () => {
  const pixels = usePixels();
  return (
    <Pixels
      {...pixels}
      className="bg-(--bui-ground) p-edge text-(--bui-text)"
      style={{
        width: pixels.tall
          ? 'calc(var(--px) * 320)'
          : 'max(calc(var(--px) * 320), 76em)',
      }}
    >
      <Board />
    </Pixels>
  );
};

export const MoodBoard: Story = {
  render: () => <Sheet />,
  play: async ({ canvasElement }) => {
    canvasElement
      .querySelector<HTMLElement>('[data-slot=picker-item] [aria-current=true]')
      ?.focus({ focusVisible: true } as FocusOptions);
  },
};
