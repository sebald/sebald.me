import { useState } from 'react';

import { Button } from '../../button/button';
import { Form } from '../../form/form';
import { Actions, Content, Title } from '../../parts/parts';
import { Text } from '../../text/text';
import { Legend, Window } from '../../window/window';
import { TextField } from '../text-field';

/**
 * Naming the hero before a run: a form window, the field and the buttons
 * under it in a `Form`, no menu (a form is a window of its own). Type a
 * name, Enter sends the form; Down goes to the buttons, Left and Right between
 * them; Start does the same as Enter, Clear empties the field
 */
export function NameHero() {
  const [started, setStarted] = useState('');
  // A new key empties the field: Clear
  const [round, setRound] = useState(0);
  return (
    <Window>
      <Title>New game</Title>
      <Content>
        <Form
          key={round}
          onSubmit={data => {
            const name = String(data.get('name')).trim();
            setStarted(name && `${name} sets out.`);
          }}
        >
          <TextField
            name="name"
            maxLength={10}
            placeholder="Hero"
            autoComplete="off"
            description="Up to ten letters."
          >
            Name
          </TextField>
          <Actions>
            <Button type="submit">Start</Button>
            <Button
              variant="secondary"
              onClick={() => {
                setRound(round + 1);
                setStarted('');
              }}
            >
              Clear
            </Button>
          </Actions>
        </Form>
        {started && <Text>{started}</Text>}
      </Content>
      <Legend
        keys={[
          ['↑↓', 'row'],
          ['Enter', 'take the name'],
        ]}
        touch="Tap the field to type"
      />
    </Window>
  );
}
