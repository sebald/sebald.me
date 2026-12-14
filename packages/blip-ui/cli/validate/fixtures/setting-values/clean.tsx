import { Form, Picker, PickerSetting, Stepper } from '@sebald/blip-ui';

export const Options = ({ step }: { step: () => void }) => (
  <>
    <Picker>
      <PickerSetting id="sound" value="On" values={['Off', 'On']} onStep={step}>
        Sound
      </PickerSetting>
    </Picker>
    <Form>
      <Stepper name="mode" values={['Easy', 'Hard']}>Mode</Stepper>
    </Form>
  </>
);
