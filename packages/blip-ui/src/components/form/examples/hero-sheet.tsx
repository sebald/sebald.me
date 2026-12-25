import { useState } from 'react';

import { Button } from '../../button/button';
import { Actions, Content, Title } from '../../parts/parts';
import { TextField } from '../../text-field/text-field';
import { Text } from '../../text/text';
import { Legend, Window } from '../../window/window';
import { Form } from '../form';

/**
 * Naming a hero: a form window whose rows the arrows move through with no
 * key code of the game's own. Down goes from the name to the motto to the
 * buttons and round again, Left and Right between the buttons, Enter in a
 * field sends the form, Esc lets go of a field
 */
export function HeroSheet() {
  const [saved, setSaved] = useState('');
  return (
    <Window>
      <Title>Hero</Title>
      <Content>
        <Form
          onSubmit={data =>
            setSaved(`Hero ${String(data.get('name')) || 'Ada'} saved.`)
          }
        >
          <TextField
            name="name"
            maxLength={12}
            placeholder="Ada"
            autoComplete="off"
          >
            Name
          </TextField>
          <TextField
            name="motto"
            maxLength={24}
            placeholder="Ship it"
            autoComplete="off"
            description="A line they say."
          >
            Motto
          </TextField>
          <Actions>
            <Button type="submit">Save</Button>
            <Button variant="secondary" onClick={() => setSaved('')}>
              Cancel
            </Button>
          </Actions>
        </Form>
        {saved && <Text>{saved}</Text>}
      </Content>
      <Legend
        keys={[
          ['↑↓', 'row'],
          ['←→', 'button'],
          ['Enter', 'save'],
        ]}
        touch="Tap a field to type"
      />
    </Window>
  );
}
