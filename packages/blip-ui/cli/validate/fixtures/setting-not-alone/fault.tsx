import { Form, Picker, Setting } from '@sebald/blip-ui';

export const Options = () => (
  <>
    <Picker>
      <Setting values={['Off', 'On']}>Sound</Setting>
    </Picker>
    <Form>
      <Setting values={['Easy', 'Hard']}>Mode</Setting>
    </Form>
  </>
);

// expect: C-SETTING-1 @ 6
// expect: C-SETTING-6 @ 9
