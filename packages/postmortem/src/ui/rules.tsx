'use client';

import {
  Actions,
  Content,
  Dialog,
  Legend,
  Picker,
  PickerItem,
  Title,
} from '@sebald/blip-ui';

const RULES = [
  'Place every member of the cast on the floor plan: exactly one in each row and each column.',
  'Desks, plants and the like hold nobody. Chairs and sofas can be sat on.',
  'Things are always on the floor, never on a chair or other furniture.',
  'Every statement is true. "Beside" stops at a wall.',
  'The culprit is the one person alone in a room with the target.',
  'Once everyone is in the right place, name the culprit.',
] as const;

/** The rules on one card, from the title and from Pause */
export const Rules = ({ onClose }: { onClose: () => void }) => (
  <Dialog open onOpenChange={open => !open && onClose()}>
    <Title>How to play</Title>
    <Content>
      <ol className="m-0 grid list-none gap-related p-0">
        {RULES.map((rule, i) => (
          <li key={i} className="flex gap-[1ch]">
            <span className="shrink-0">{i + 1}.</span>
            <span>{rule}</span>
          </li>
        ))}
      </ol>
    </Content>
    <Actions>
      <Picker>
        <PickerItem id="back" variant="back" onSelect={onClose}>
          Back
        </PickerItem>
      </Picker>
    </Actions>
    <Legend keys={[['Esc', 'back']]} touch="Tap Back" />
  </Dialog>
);
