import type { Meta, StoryObj } from '@storybook/react-vite';

import { Face, type FaceProps, Faces } from '../faces/faces';
import { KeyCap } from '../key-cap/key-cap';
import { Face as Art } from '../portrait/examples/speaker-line';
import { Portrait } from '../portrait/portrait';
import { CastWithKeys as CastWithKeysExample } from './examples/cast-with-keys';
import { OnABoard as OnABoardExample } from './examples/on-a-board';
import { Nameplate, NameplateInfo } from './nameplate';

const meta = {
  title: 'Components/Nameplate',
  component: Nameplate,
  args: { children: 'Nadia', variant: 'default' },
  argTypes: {
    children: { control: 'text' },
    variant: {
      control: 'inline-radio',
      options: ['default', 'badge', 'place', 'special'],
      table: { defaultValue: { summary: 'default' } },
    },
  },
} satisfies Meta<typeof Nameplate>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const VARIANTS = ['default', 'badge', 'place', 'special'] as const;
const NAMES = {
  default: 'Nadia',
  badge: 'Walter',
  place: 'Kitchen',
  special: 'Yoghurt',
};

const INFOS = {
  default: ['Leni', 'Office dog'],
  badge: ['Bo', 'Coach'],
  place: ['Kitchen', 'Floor 2'],
  special: ['Yoghurt', 'Gone'],
} as const;

const STATES: [string, Partial<FaceProps>][] = [
  ['Rest', {}],
  ['Chosen', { chosen: true }],
  ['Maybe', { chosen: 'maybe' }],
  ['Both', { chosen: true, pointed: true }],
  ['Done', { done: true }],
];

/**
 * Each variant plain, with a key, and in a container too narrow for its
 * letters, then with a second line, then on faces in each state
 */
export const Overview: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid w-fit gap-section">
      <div className="grid w-fit grid-cols-[auto_auto_auto] items-center gap-section">
        {VARIANTS.flatMap(variant => [
          <Nameplate key={variant} variant={variant}>
            {NAMES[variant]}
          </Nameplate>,
          <Nameplate key={`${variant}-key`} variant={variant}>
            {NAMES[variant]}
            <KeyCap aria-hidden>6</KeyCap>
          </Nameplate>,
          <div key={`${variant}-narrow`} className="w-[3.5em]">
            <Nameplate variant={variant}>Production</Nameplate>
          </div>,
        ])}
      </div>
      <div className="flex items-start gap-section">
        {VARIANTS.map(variant => (
          <Nameplate key={variant} variant={variant}>
            {INFOS[variant][0]}
            <NameplateInfo>{INFOS[variant][1]}</NameplateInfo>
          </Nameplate>
        ))}
        <div className="w-[3.5em]">
          <Nameplate>
            Leni
            <NameplateInfo>Office dog</NameplateInfo>
          </Nameplate>
        </div>
      </div>
      {(['default', 'special'] as const).map(variant => (
        <Faces
          key={variant}
          aria-label={variant}
          className="tall:grid-flow-row tall:grid-cols-4"
        >
          {STATES.map(([state, props]) => (
            <Face key={state} aria-label={`Mira, ${state}`} {...props}>
              <Portrait>
                <Art />
              </Portrait>
              <KeyCap aria-hidden>1</KeyCap>
              <Nameplate variant={variant}>{state}</Nameplate>
            </Face>
          ))}
        </Faces>
      ))}
    </div>
  ),
};

export const CastWithKeys: Story = {
  name: 'A cast with keys',
  parameters: { controls: { disable: true } },
  render: () => <CastWithKeysExample />,
};

export const OnABoard: Story = {
  name: 'On a board',
  parameters: { controls: { disable: true } },
  render: () => <OnABoardExample />,
};
