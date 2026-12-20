import type { Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import { SoundProvider } from '../../providers/sound';
import { SoundSwitches as SoundSwitchesExample } from './examples/sound-switches';

const meta = {
  title: 'Guides/Sound',
  parameters: { controls: { disable: true } },
  decorators: [
    Story => (
      <SoundProvider storageKey="blip-ui:storybook-sound">
        <Story />
      </SoundProvider>
    ),
    ...onAStage,
  ],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const SoundSwitches: Story = {
  render: () => <SoundSwitchesExample />,
};
