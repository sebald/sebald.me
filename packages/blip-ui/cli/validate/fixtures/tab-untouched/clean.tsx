import { useKeys } from '@sebald/blip-ui';

export const Fields = ({ back }: { back: () => void }) => {
  useKeys({ Escape: back });
  return (
    <form>
      <input />
      <div tabIndex={-1} />
      <div tabIndex={0} />
    </form>
  );
};
