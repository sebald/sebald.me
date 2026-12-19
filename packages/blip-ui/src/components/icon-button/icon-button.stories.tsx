import type { Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import { Pixels, usePixels } from '../../providers/pixels';
import { Controls } from '../controls/controls';
import { ICONS, type IconName } from '../pixel-icon/icons';
import { SoundToggle as SoundToggleExample } from './examples/sound-toggle';
import { IconButton, IconToggle } from './icon-button';

const meta = {
  title: 'Components/IconButton',
  component: IconButton,
  args: {
    icon: 'back',
    'aria-label': 'Back (Esc)',
    label: 'Back',
    disabled: false,
  },
  argTypes: {
    icon: { control: 'select', options: Object.keys(ICONS) as IconName[] },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const Label = ({ children }: { children: string }) => (
  <span className="text-[0.75em] text-(--bui-dim)">{children}</span>
);

const States = () => (
  <>
    <IconButton slot="leave" icon="back" label="Back" aria-label="Back (Esc)" />
    <IconButton
      slot="leave"
      icon="pause"
      label="Pause"
      aria-label="Pause (Esc)"
      disabled
    />
    <IconToggle
      pressed={false}
      icon="soundOff"
      pressedIcon="soundOn"
      label="Sound off"
      pressedLabel="Sound on"
      aria-label="Sound (M)"
      onPressedChange={() => {}}
    />
    <IconToggle
      pressed
      icon="soundOff"
      pressedIcon="soundOn"
      label="Sound off"
      pressedLabel="Sound on"
      aria-label="Sound (M)"
      onPressedChange={() => {}}
    />
  </>
);

const Corner = () => {
  const { scale } = usePixels();
  return (
    <Pixels
      scale={scale}
      tall={false}
      className="relative h-[calc(var(--px)*24)] w-[calc(var(--px)*120)] max-w-full"
    >
      <Controls show="always">
        <States />
      </Controls>
    </Pixels>
  );
};

export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid w-fit gap-y-3">
      <Label>corner</Label>
      <Corner />
      <Label>bar</Label>
      <Pixels
        scale={1}
        tall
        className="relative h-[60px] w-[480px]"
        style={{ ['--bui-bar' as string]: '52px' }}
      >
        <Controls>
          <States />
        </Controls>
      </Pixels>
    </div>
  ),
};

export const SoundToggle: Story = {
  decorators: onAStage,
  parameters: { controls: { disable: true } },
  render: () => <SoundToggleExample />,
};
