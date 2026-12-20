'use client';

import {
  Actions,
  Content,
  Dialog,
  Legend,
  Picker,
  PickerGroup,
  PickerItem,
  Title,
} from '@sebald/blip-ui';

import type { CastId, Incident } from '../lib/incident';
import { lineStart } from './cast';

interface AccuseProps {
  incident: Incident;
  onAccuse: (suspect: CastId) => void;
  onClose: () => void;
}

/** File the postmortem: name the suspect who was alone with the target */
export const Accuse = ({ incident, onAccuse, onClose }: AccuseProps) => {
  const target = incident.cast.find(member => member.id === incident.target)!;
  return (
    <Dialog open onOpenChange={open => !open && onClose()}>
      <Title>File postmortem</Title>
      <Content>
        <p className="m-0">Who was alone with {target.name}?</p>
      </Content>
      <Actions>
        <Picker>
          {incident.suspects.map(suspect => (
            <PickerItem
              key={suspect.id}
              id={suspect.id}
              onSelect={() => onAccuse(suspect.id)}
            >
              {lineStart(suspect.name)}
            </PickerItem>
          ))}
          <PickerGroup>
            <PickerItem id="back" variant="back" onSelect={onClose}>
              Back
            </PickerItem>
          </PickerGroup>
        </Picker>
      </Actions>
      <Legend
        keys={[
          ['↑↓', 'choose'],
          ['Enter', 'name'],
          ['Esc', 'back'],
        ]}
        touch="Tap the culprit"
      />
    </Dialog>
  );
};
