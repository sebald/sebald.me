import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';

import { Pixels, usePixels } from '../../providers/pixels';
import { Button } from '../button/button';
import { Form } from '../form/form';
import { Actions, Content, Title } from '../parts/parts';
import { Stepper } from '../stepper/stepper';
import { Legend, Window } from '../window/window';
import { KindsOfSettings as KindsOfSettingsExample } from './examples/kinds-of-settings';
import { FormPage, FormPages } from './form-pages';

/** A piece of stage, wide enough for a form's words at 1x too */
const Stage = ({ children }: { children: ReactNode }) => {
  const pixels = usePixels();
  return (
    <Pixels
      {...pixels}
      className="bg-(--bui-ground) p-edge text-(--bui-text)"
      style={{
        width: pixels.tall
          ? 'max(calc(var(--px) * 134), 20em)'
          : 'max(calc(var(--px) * 160), 22em)',
      }}
    >
      {children}
    </Pixels>
  );
};

const legend = (
  <Legend
    keys={[
      ['↑↓', 'row'],
      ['←→', 'change'],
      ['Esc', 'back'],
    ]}
    touch="Tap a row to change it"
  />
);

const meta = {
  title: 'Components/Form pages',
  component: FormPages,
  args: { value: 'Sound', children: null },
  argTypes: {
    // The open page by its name: Sound or Display
    value: { control: 'text' },
    children: { control: false },
  },
  decorators: [
    Story => (
      <Stage>
        <Story />
      </Stage>
    ),
  ],
} satisfies Meta<typeof FormPages>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Two pages of a form, one open: switch `value` and the window keeps its
 * size, the button after the pages its place
 */
export const Default: Story = {
  render: ({ value }) => (
    <Window>
      <Title>{value}</Title>
      <Content>
        <Form>
          <FormPages value={value}>
            <FormPage value="Sound">
              <Stepper values={['Off', 'On']} defaultValue="On">
                Music
              </Stepper>
            </FormPage>
            <FormPage value="Display">
              <Stepper
                values={['Slow', 'Normal', 'Fast']}
                defaultValue="Normal"
              >
                Text
              </Stepper>
            </FormPage>
          </FormPages>
          <Actions>
            <Button>Back</Button>
            <Button variant="secondary">Defaults</Button>
          </Actions>
        </Form>
      </Content>
      {legend}
    </Window>
  ),
};

/** The kind picked in the form itself: the rows under it change, nothing moves */
export const KindsOfSettings: Story = {
  name: 'Kinds of settings',
  parameters: { controls: { disable: true } },
  render: () => <KindsOfSettingsExample />,
};
