import { useKeys } from '@sebald/blip-ui';

export const Fields = ({ next }: { next: () => void }) => {
  useKeys({ Tab: next });
  return (
    <form>
      <input tabIndex={2} />
      <input tabIndex={1} />
    </form>
  );
};

// expect: C-MENUS-AND-FORMS-2 @ 4
// expect: C-MENUS-AND-FORMS-2 @ 7
// expect: C-MENUS-AND-FORMS-2 @ 8
