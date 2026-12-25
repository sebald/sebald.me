import type { Meta, StoryObj } from '@storybook/react-vite';

import { KeyCap } from '../key-cap/key-cap';
import { Face as Art } from '../portrait/examples/speaker-line';
import { Portrait } from '../portrait/portrait';
import { Stamp } from '../stamp/stamp';
import { RoleChoice as RoleChoiceExample } from './examples/role-choice';
import { TeamRow as TeamRowExample } from './examples/team-row';
import {
  Face,
  FaceInfo,
  FaceMark,
  FaceName,
  type FaceProps,
  Faces,
} from './faces';

const PARTS = (
  <>
    <Portrait>
      <Art />
    </Portrait>
    <FaceName>Mira</FaceName>
    <FaceInfo>
      <KeyCap>1</KeyCap>
    </FaceInfo>
  </>
);

const meta = {
  title: 'Components/Faces',
  component: Face,
  subcomponents: { Faces, FaceMark, FaceName, FaceInfo },
  args: {
    'aria-label': 'Mira',
    chosen: false,
    blink: false,
    done: false,
    disabled: false,
    pointed: false,
    children: PARTS,
  },
  argTypes: {
    children: { control: false },
    chosen: { control: 'boolean' },
  },
  render: args => (
    <Faces aria-label="Party">
      <Face {...args} />
    </Faces>
  ),
} satisfies Meta<typeof Face>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const STATES: [string, Partial<FaceProps>][] = [
  ['rest', {}],
  ['chosen', { chosen: true }],
  ['maybe', { chosen: 'maybe' }],
  ['pointed', { pointed: true }],
  ['both', { chosen: true, pointed: true }],
  ['done', { done: true }],
  ['disabled', { disabled: true }],
];

export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-section">
      <Faces
        aria-label="With a name"
        className="tall:grid-flow-row tall:grid-cols-4"
      >
        {STATES.map(([state, props]) => (
          <Face key={state} aria-label={`Mira, ${state}`} {...props}>
            <Portrait>
              <Art />
            </Portrait>
            <FaceName>{state}</FaceName>
            <FaceInfo>
              <KeyCap>1</KeyCap>
            </FaceInfo>
          </Face>
        ))}
      </Faces>
      <Faces
        aria-label="Without"
        className="tall:grid-flow-row tall:grid-cols-4"
      >
        {STATES.map(([state, props]) => (
          <Face key={state} aria-label={`Odo, ${state}`} {...props}>
            <Portrait>
              <Art hair="info" />
            </Portrait>
            {state === 'done' && (
              <FaceMark>
                <Stamp word="OK" />
              </FaceMark>
            )}
          </Face>
        ))}
      </Faces>
    </div>
  ),
};

export const RoleChoice: Story = {
  parameters: { controls: { disable: true } },
  render: () => <RoleChoiceExample />,
};

export const TeamRow: Story = {
  parameters: { controls: { disable: true } },
  render: () => <TeamRowExample />,
};
