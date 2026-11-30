import { useState } from 'react';

import { Button } from '../../button/button';
import { Form } from '../../form/form';
import { Actions, Content, Title } from '../../parts/parts';
import { Stepper } from '../../stepper/stepper';
import { Window } from '../../window/window';
import { Page, Pages } from '../pages';

/**
 * Two kinds of settings in one window, picked by the first row: the
 * window keeps the size of the larger kind, and Back stays where it is as
 * the kind changes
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
          <Pages value={kind}>
            <Page value="Sound">
              <Stepper values={['Off', 'On']} defaultValue="On">
                Music
              </Stepper>
            </Page>
            <Page value="Display">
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
            </Page>
          </Pages>
          <Actions>
            <Button>Back</Button>
          </Actions>
        </Form>
      </Content>
    </Window>
  );
}
