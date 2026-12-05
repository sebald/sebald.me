import { useAnnounce } from '@sebald/blip-ui';

export const Status = ({ text }: { text: string }) => {
  const announce = useAnnounce();
  return (
    <button type="button" role="button" onClick={() => announce(text)}>
      Save
    </button>
  );
};
