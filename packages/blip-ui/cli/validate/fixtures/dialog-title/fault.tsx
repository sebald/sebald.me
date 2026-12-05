// expect: C-DIALOG-1 @ 6
import { Content, Dialog } from '@sebald/blip-ui';

export const Options = ({ open }: { open: boolean }) => (
  <>
    <Dialog open={open}>
      <Content>Sound and music.</Content>
    </Dialog>
    <div>
      <h2>Not a Blip dialog</h2>
    </div>
  </>
);
