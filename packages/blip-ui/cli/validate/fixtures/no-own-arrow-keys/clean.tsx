import { Legend, Picker, PickerItem, useKeys } from '@sebald/blip-ui';

export const Menu = ({ back }: { back: () => void }) => {
  useKeys({ Escape: back, m: back });
  return (
    <>
      <Picker>
        <PickerItem id="a">A</PickerItem>
      </Picker>
      <Legend keys={[['Enter', 'confirm']]} touch="Tap a line" />
    </>
  );
};
