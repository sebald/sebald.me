import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ReactNode, useState } from 'react';

import { Pixels, usePixels } from '../../providers/pixels';
import { Button } from '../button/button';
import { Controls } from '../controls/controls';
import { IconButton } from '../icon-button/icon-button';
import { Actions, Content, Title } from '../parts/parts';
import { Picker, PickerItem } from '../picker/picker';
import { Screen } from '../screen/screen';
import { Stage as GameStage } from '../stage/stage';
import { Text } from '../text/text';
import { Legend } from '../window/window';
import { Dialog, type DialogProps } from './dialog';
import { OfficeGuide } from './examples/office-guide';
import { Options } from './examples/options';

const Stage = ({ children }: { children: ReactNode }) => {
  const pixels = usePixels();
  return (
    <Pixels
      {...pixels}
      className="overflow-hidden bg-(--bui-ground) p-edge text-(--bui-text)"
      style={{
        width: `max(calc(var(--px) * 320), 30em)`,
        height: `max(calc(var(--px) * ${pixels.tall ? 400 : 180}), 18em)`,
      }}
    >
      {children}
    </Pixels>
  );
};

const meta = {
  title: 'Components/Dialog',
  component: Dialog,
  args: { defaultOpen: true, role: 'dialog', size: 'default', children: null },
  argTypes: {
    defaultOpen: { control: 'boolean' },
    role: {
      control: 'inline-radio',
      options: ['dialog', 'alertdialog'],
      table: { defaultValue: { summary: 'dialog' } },
    },
    size: {
      control: 'inline-radio',
      options: ['default', 'large'],
      table: { defaultValue: { summary: 'default' } },
    },
    open: { control: false },
    onOpenChange: { control: false },
    children: { control: false },
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  decorators: [
    Story => (
      <Stage>
        <Story />
      </Stage>
    ),
  ],
  render: args => <Options {...args} />,
};

export const Overview: Story = {
  parameters: { controls: { disable: true } },
  decorators: [
    Story => (
      <div className="flex flex-wrap gap-section">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      <Stage>
        <Dialog defaultOpen>
          <Title>Hide the hints?</Title>
          <Content>
            <Text>You can show them again in Options.</Text>
          </Content>
          <Actions>
            <Button variant="secondary">Stay</Button>
            <Button>Hide</Button>
          </Actions>
          <Legend keys={[['Esc', 'stay']]} touch="Tap a button" />
        </Dialog>
      </Stage>
      <Stage>
        <Dialog defaultOpen size="large">
          <Title>How it works</Title>
          <Content>
            <ol className="m-0 grid list-none gap-related p-0">
              <li>
                1. They say something. You answer before the clock runs out.
              </li>
              <li>2. A good answer moves the beam your way.</li>
              <li>3. Push it all the way and the meeting is yours.</li>
            </ol>
          </Content>
          <Legend keys={[['Esc', 'close']]} touch="Tap outside" />
        </Dialog>
      </Stage>
    </>
  ),
};

export const WithTabs: Story = {
  parameters: { controls: { disable: true } },
  decorators: [
    Story => (
      <Stage>
        <Story />
      </Stage>
    ),
  ],
  render: () => <OfficeGuide defaultOpen />,
};

const Presses = ({ role }: Pick<DialogProps, 'role'>) => {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <GameStage label="Stage" tallWhenSmall>
      <Screen variant="centered">
        <Button onClick={() => setOpen(true)}>Open</Button>
        <Text>{`Pressed ${count}`}</Text>
      </Screen>
      <Controls>
        <IconButton
          slot="leave"
          icon="back"
          label="Under"
          aria-label="Under"
          onClick={() => setCount(n => n + 1)}
        />
      </Controls>
      <Dialog role={role} open={open} onOpenChange={setOpen}>
        <Title>Asked</Title>
        <Actions>
          <Button onClick={() => setOpen(false)}>Answer</Button>
        </Actions>
      </Dialog>
    </GameStage>
  );
};

/** Over a button of the bar, in a small window: `dialog.spec.ts` presses it */
export const Small: Story = {
  tags: ['no-vrt'],
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
  render: () => <Presses />,
};

export const SmallAlert: Story = {
  ...Small,
  // Read from the source: a spread does not carry them
  tags: ['no-vrt'],
  render: () => <Presses role="alertdialog" />,
};

/**
 * A menu with a note that leaves no room under its window but the bar's:
 * `picker-note.spec.ts` opens it on a phone
 */
export const SmallNote: Story = {
  tags: ['no-vrt'],
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
  render: () => (
    <GameStage label="Stage" tallWhenSmall>
      <Screen variant="centered">
        <Text>Camp</Text>
      </Screen>
      <Controls>
        <IconButton slot="leave" icon="back" label="Back" aria-label="Back" />
      </Controls>
      <Dialog defaultOpen>
        <Title>Options</Title>
        <Actions>
          <Picker>
            {['Names', 'Ticks', 'Dots', 'Music', 'Effects'].map(name => (
              <PickerItem
                key={name}
                id={name}
                note="A few words on what this line does, two lines long."
                onSelect={() => {}}
              >
                {name}
              </PickerItem>
            ))}
            <PickerItem id="close" variant="back" onSelect={() => {}}>
              Close
            </PickerItem>
          </Picker>
        </Actions>
      </Dialog>
    </GameStage>
  ),
};
