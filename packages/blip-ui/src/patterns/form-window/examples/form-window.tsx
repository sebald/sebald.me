import { useState } from 'react';

import { Button } from '../../../components/button/button';
import { Form } from '../../../components/form/form';
import { Actions, Content, Title } from '../../../components/parts/parts';
import { Screen } from '../../../components/screen/screen';
import { Stepper } from '../../../components/stepper/stepper';
import { TextField } from '../../../components/text-field/text-field';
import { ScreenTitle, Text } from '../../../components/text/text';
import { Legend, Window } from '../../../components/window/window';
import { useKeys } from '../../../hooks/use-keys';

/**
 * A form window: the values of one thing, set together and sent with one
 * button. A name to type, a stepper for each choice (On and Off too), then
 * the main button and Back. The Form moves its rows by the arrows, with
 * no key code of the screen's own; Esc does what Back does. Put it on a
 * `Stage`
 */
export function FormWindow() {
  const [started, setStarted] = useState('');
  // A real screen goes back here: the Back button and Esc do the same
  const back = () => setStarted('');
  useKeys({ Escape: back });
  return (
    <Screen>
      <ScreenTitle blurb="Who goes, and how hard.">New run</ScreenTitle>
      <Window>
        <Title>Your hero</Title>
        <Content>
          <Form
            onSubmit={data =>
              setStarted(
                `${String(data.get('name')) || 'Rowan'} the ${String(data.get('class'))} sets out, ${String(data.get('difficulty')).toLowerCase()}.`,
              )
            }
          >
            <TextField
              name="name"
              maxLength={12}
              placeholder="Rowan"
              autoComplete="off"
            >
              Name
            </TextField>
            <Stepper name="class" values={['Scout', 'Smith', 'Sage']}>
              Class
            </Stepper>
            <Stepper
              name="difficulty"
              values={['Easy', 'Normal', 'Hard']}
              defaultValue="Normal"
            >
              Difficulty
            </Stepper>
            <Stepper name="hints" values={['Off', 'On']} defaultValue="On">
              Hints
            </Stepper>
            {/* Wraps in the width the rows give: a long name doesn't
                widen the window and move it under the title */}
            {started && (
              <Text className="[contain:inline-size]">{started}</Text>
            )}
            <Actions>
              <Button type="submit">Start</Button>
              <Button variant="secondary" onClick={back}>
                Back
              </Button>
            </Actions>
          </Form>
        </Content>
        <Legend
          keys={[
            ['↑↓', 'row'],
            ['←→', 'change'],
            ['Enter', 'start'],
            ['Esc', 'back'],
          ]}
          touch="Tap a row"
        />
      </Window>
    </Screen>
  );
}
