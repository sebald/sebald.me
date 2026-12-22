import type { Meta, StoryObj } from '@storybook/react-vite';

import { onAStage } from '../../../.storybook/stage';
import {
  ActionBar,
  ActionBarGroup,
  ActionBarMenu,
} from '../action-bar/action-bar';
import { Stage } from '../stage/stage';
import { MoreMenu as MoreMenuExample } from './examples/more-menu';
import { MenuDivider, MenuItem, MenuSwitch } from './menu';

const meta = {
  title: 'Components/Menu',
  component: MenuItem,
  subcomponents: { MenuSwitch, MenuDivider },
  // A game never shows a stage at 1x (under `MIN_SCALE`, 2.25)
  tags: ['no-vrt-1x'],
  args: { children: 'How to play', disabled: false },
  argTypes: {
    children: { control: 'text' },
    disabled: {
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } },
    },
    onClick: { control: false },
  },
} satisfies Meta<typeof MenuItem>;

export default meta;
type Story = StoryObj<typeof meta>;

const noop = () => {};

export const Default: Story = {
  decorators: onAStage,
  render: args => (
    <div className="absolute inset-x-0 bottom-0 not-tall:p-edge">
      <ActionBar variant="framed" aria-label="Actions">
        <ActionBarGroup>
          <ActionBarMenu label="More" open>
            <MenuItem {...args} />
          </ActionBarMenu>
        </ActionBarGroup>
      </ActionBar>
    </div>
  ),
};

/** Every kind of row and state, open */
export const Overview: Story = {
  decorators: onAStage,
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="absolute inset-x-0 bottom-0 not-tall:p-edge">
      <ActionBar variant="framed" aria-label="Actions">
        <ActionBarGroup>
          <ActionBarMenu label="More" open>
            <MenuSwitch checked onCheckedChange={noop}>
              Names on the board
            </MenuSwitch>
            <MenuSwitch checked={false} onCheckedChange={noop}>
              Sound
            </MenuSwitch>
            <MenuSwitch checked={false} onCheckedChange={noop} disabled>
              Fullscreen
            </MenuSwitch>
            <MenuDivider />
            <MenuItem>How to play</MenuItem>
            <MenuItem disabled>Restart</MenuItem>
          </ActionBarMenu>
        </ActionBarGroup>
      </ActionBar>
    </div>
  ),
};

/** On a page zoomed to 200%: `menu.spec.ts` opens it in a small window */
export const Small: Story = {
  tags: ['no-vrt'],
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
  render: () => (
    <Stage label="Stage" tallWhenSmall>
      <MoreMenuExample />
    </Stage>
  ),
};

/** Shut until it is pressed: `menu.spec.ts` covers how it behaves */
export const MoreMenu: Story = {
  decorators: onAStage,
  name: 'More menu',
  tags: ['no-vrt'],
  parameters: { controls: { disable: true } },
  render: () => <MoreMenuExample />,
};
