import { Stamp } from '@sebald/blip-ui';

export const Result = ({ word }: { word: string }) => (
  <>
    <Stamp word="SHIPPED" />
    <Stamp word="no deal" />
    <Stamp word={word} />
  </>
);
