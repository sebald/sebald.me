import { Form, Picker, PickerSetting, Stepper } from '@sebald/blip-ui';

export const Options = ({ step }: { step: () => void }) => (
  <>
    <Picker>
      <PickerSetting id="sound" value="On" onStep={step}>
        Sound
      </PickerSetting>
    </Picker>
    <Form>
      <Stepper name="mode">Mode</Stepper>
    </Form>
  </>
);

// expect: C-SETTING-2 @ 6
// expect: C-SETTING-7 @ 11
