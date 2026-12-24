import { useState } from 'react';

import { Button } from '../../button/button';
import { Form } from '../../form/form';
import { Actions, Content, Title } from '../../parts/parts';
import { Stepper } from '../../stepper/stepper';
import { Legend, Window } from '../../window/window';
import { FormPage, FormPages } from '../form-pages';

/**
 * Two kinds of settings in one window, picked by the first row: the
 * window keeps the size of the larger kind, and the way back stays where it is as
 * the kind changes. Each change applies as it is made, so there is no Save.
 * The way back is the main button and Defaults the quieter one
 */
export function KindsOfSettings() {
  const [kind, setKind] = useState('Sound');
  return (
    <Window>
      <Title>Settings</Title>
      <Content>
        <Form>
          <Stepper
            values={['Sound', 'Display']}
            value={kind}
            onValueChange={setKind}
          >
            Kind
          </Stepper>
          <FormPages value={kind}>
            <FormPage value="Sound">
              <Stepper values={['Off', 'On']} defaultValue="On">
                Music
              </Stepper>
            </FormPage>
            <FormPage value="Display">
              <Stepper
                values={['Slow', 'Normal', 'Fast']}
                defaultValue="Normal"
              >
                Text
              </Stepper>
              <Stepper
                values={['Full', 'Fewer']}
                description="Fewer for eyes that flashes hurt."
              >
                Flashes
              </Stepper>
            </FormPage>
          </FormPages>
          <Actions>
            <Button>Close</Button>
            <Button variant="secondary">Defaults</Button>
          </Actions>
        </Form>
      </Content>
      <Legend
        keys={[
          ['↑↓', 'row'],
          ['←→', 'change'],
          ['Esc', 'back'],
        ]}
        touch="Tap a row to change it"
      />
    </Window>
  );
}
