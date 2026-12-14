import { Content, Dialog, Title } from '@sebald/blip-ui';

export const Options = ({ open }: { open: boolean }) => (
  <Dialog open={open}>
    <Title>Options</Title>
    <Content>Sound and music.</Content>
  </Dialog>
);
