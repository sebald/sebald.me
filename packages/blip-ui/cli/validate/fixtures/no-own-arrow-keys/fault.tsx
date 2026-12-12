import { Picker, PickerItem, useKeys } from '@sebald/blip-ui';

export const Menu = ({ back, next }: { back: () => void; next: () => void }) => {
  useKeys({ Escape: back, ArrowDown: next });
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Enter') next();
  };
  return (
    <div onKeyDown={onKey}>
      <Picker>
        <PickerItem id="a">A</PickerItem>
      </Picker>
    </div>
  );
};

// The arrows are the Picker's in any component of the file
export const Pad = ({ next }: { next: () => void }) => {
  useKeys({ ArrowUp: next, Enter: next });
  return null;
};

// A screen's Enter is the menu's it renders, even from another component
export const Screen = ({ next }: { next: () => void }) => {
  useKeys({ Enter: next });
  return <Menu back={next} next={next} />;
};

// expect: C-MENUS-AND-FORMS-1 @ 4
// expect: C-MENUS-AND-FORMS-1 @ 9
// expect: C-MENUS-AND-FORMS-1 @ 19
// expect: C-MENUS-AND-FORMS-1 @ 25
