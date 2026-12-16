import { useState } from 'react';

import { Actions, Content, Title } from '../../parts/parts';
import { Picker, PickerItem } from '../../picker/picker';
import { Legend, Window } from '../../window/window';
import { Line } from '../line';

const REPLIES = [
  {
    id: 'letter',
    says: 'I carry a letter.',
    answer: 'Then be quick about it.',
  },
  { id: 'wait', says: 'I can wait.', answer: 'Suit yourself. Dawn is far.' },
];

/**
 * A line and the replies to it: what the guard said stays over the list,
 * past, while the player picks. Picked, the reply is the player's line, past
 * in its turn, and the guard's answer is the live one
 */
export function PickAReply() {
  const [picked, setPicked] = useState<string>();
  const reply = REPLIES.find(each => each.id === picked);

  return (
    <Window>
      <Title>Gate guard</Title>
      <Content>
        {reply ? (
          <>
            <Line past>{reply.says}</Line>
            <Line variant="secondary">{reply.answer}</Line>
          </>
        ) : (
          <Line variant="secondary" past>
            Nobody passes after dark.
          </Line>
        )}
      </Content>
      <Actions>
        <Picker key={picked ?? 'replies'}>
          {reply ? (
            <PickerItem id="again" onSelect={() => setPicked(undefined)}>
              Ask again
            </PickerItem>
          ) : (
            REPLIES.map(each => (
              <PickerItem
                key={each.id}
                id={each.id}
                onSelect={() => setPicked(each.id)}
              >
                {each.says}
              </PickerItem>
            ))
          )}
        </Picker>
      </Actions>
      <Legend
        keys={[
          ['↑↓', 'choose'],
          ['Enter', 'say'],
        ]}
        touch="Tap a reply"
      />
    </Window>
  );
}
