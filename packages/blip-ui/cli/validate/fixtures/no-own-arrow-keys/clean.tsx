import {
  Legend,
  Line,
  Picker,
  PickerItem,
  Typewriter,
  useKeys,
} from '@sebald/blip-ui';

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

// A typing line's press to skip (C-TYPEWRITER-2), in a component without the menu
export const Spoken = ({ next }: { next: () => void }) => {
  useKeys({ Enter: next, ' ': next });
  return (
    <Line>
      <Typewriter typed={2}>Hi</Typewriter>
    </Line>
  );
};
