import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';

import { Controls } from '../components/controls/controls';
import { IconButton, IconToggle } from '../components/icon-button/icon-button';
import { Meeting as DuelMeeting } from '../patterns/duel/examples/meeting';
import { PickARole as MenuScreen } from '../patterns/menu-screen/examples/pick-a-role';
import { Pixels, usePixels } from '../providers/pixels';

const noop = () => {};

const BAR = 52;

const Stage = ({ children }: { children: ReactNode }) => {
  const pixels = usePixels();
  return (
    <Pixels
      {...pixels}
      className="relative overflow-hidden bg-(--bui-ground) text-(--bui-text)"
      style={{
        width: 'calc(var(--px) * 320)',
        height: `calc(var(--px) * ${pixels.tall ? 500 : 180})`,
        ['--bui-bar' as string]: `${pixels.tall ? BAR : 0}px`,
      }}
    >
      {children}
      <Controls show="always">
        <IconButton slot="leave" icon="back" aria-label="Back" label="Back" />

        <IconToggle
          icon="soundOff"
          pressedIcon="soundOn"
          aria-label="Sound"
          label="Sound off"
          pressedLabel="Sound on"
          pressed
          onPressedChange={noop}
        />
      </Controls>
    </Pixels>
  );
};

const meta = {
  title: 'Compositions/Together',
  tags: ['no-vrt-1x'],
  parameters: { controls: { disable: true } },
  decorators: [
    Story => (
      <Stage>
        <Story />
      </Stage>
    ),
  ],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Menu: Story = {
  render: () => <MenuScreen />,
};

export const Duel: Story = {
  render: () => <DuelMeeting />,
};
