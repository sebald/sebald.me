import { useState } from 'react';

import { Confirm } from '../../confirm/confirm';
import { Controls } from '../../controls/controls';
import { Actions, Content, Title } from '../../parts/parts';
import { Picker, PickerItem } from '../../picker/picker';
import { Screen } from '../../screen/screen';
import { Text } from '../../text/text';
import { Legend, Window } from '../../window/window';
import { WayOut } from '../way-out';

const noop = () => {};

/**
 * One choice, which asks first: while the question is open Escape is the
 * question's, and only the next one leaves the screen. Put it on a `Stage`
 */
export function AskedFirst({ onLeave = noop }: { onLeave?: () => void }) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Screen>
        <Window>
          <Title>Chapter two</Title>
          <Content>
            <Text>You were in the middle of it.</Text>
          </Content>
          <Actions>
            <Picker>
              <PickerItem id="again" onSelect={() => setAsking(true)}>
                Start over
              </PickerItem>
            </Picker>
          </Actions>
          <Legend
            keys={[
              ['↑↓', 'choose'],
              ['Enter', 'confirm'],
            ]}
            touch="Tap a line"
          />
        </Window>
        <WayOut onSelect={onLeave}>Chapters</WayOut>
      </Screen>
      <Controls />
      {asking && (
        <Confirm
          title="Start over?"
          confirm="Start over"
          cancel="Keep it"
          onConfirm={() => setAsking(false)}
          onCancel={() => setAsking(false)}
        >
          What you did in this chapter is lost.
        </Confirm>
      )}
    </>
  );
}
