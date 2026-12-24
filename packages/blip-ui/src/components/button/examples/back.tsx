import { useState } from 'react';

import { useKeys } from '../../../hooks/use-keys';
import { Form } from '../../form/form';
import { Actions, Content, Title } from '../../parts/parts';
import { Picker, PickerGroup, PickerItem } from '../../picker/picker';
import { TextField } from '../../text-field/text-field';
import { Text } from '../../text/text';
import { Legend, Window } from '../../window/window';
import { Button } from '../button';

const noop = () => {};

/**
 * What leaves each kind of window: in a menu Close, the last item, `variant="back"`
 * in a group of its own; in a form the secondary button beside the main
 * one. Esc is the same in both: the screen gives Escape the same handler
 * (`useKeys`). In a field Esc first lets go of it, the next goes back
 */
export function Back() {
  const [went, setWent] = useState(0);
  const back = () => setWent(n => n + 1);
  useKeys({ Escape: back });
  return (
    <div className="flex flex-col gap-regular">
      <div className="flex flex-wrap items-start gap-regular">
        <Window>
          <Title>Options</Title>
          <Actions>
            <Picker>
              <PickerItem id="sound" onSelect={noop}>
                Sound
              </PickerItem>
              <PickerItem id="controls" onSelect={noop}>
                Controls
              </PickerItem>
              <PickerGroup>
                <PickerItem id="back" variant="back" onSelect={back}>
                  Close
                </PickerItem>
              </PickerGroup>
            </Picker>
          </Actions>
          <Legend
            keys={[
              ['↑↓', 'choose'],
              ['Enter', 'confirm'],
              ['Esc', 'back'],
            ]}
            touch="Tap a line"
          />
        </Window>
        <Window>
          <Title>Rename hero</Title>
          <Content>
            <Form onSubmit={noop}>
              <TextField name="name" maxLength={12} placeholder="Ada">
                Name
              </TextField>
              <Actions>
                <Button type="submit">Rename</Button>
                <Button variant="secondary" onClick={back}>
                  Cancel
                </Button>
              </Actions>
            </Form>
          </Content>
          <Legend
            keys={[
              ['↑↓', 'row'],
              ['Enter', 'rename'],
              ['Esc', 'back'],
            ]}
            touch="Tap a field to type"
          />
        </Window>
      </div>
      <Text variant="hint">
        {went ? `Left, ${went}×.` : 'Nothing yet: pick one or press Esc.'}
      </Text>
    </div>
  );
}
