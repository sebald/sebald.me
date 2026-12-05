import { Button, Dialog } from '@sebald/blip-ui';
import * as Kit from '@sebald/blip-ui';
import { Card } from './card';

export const Pair = () => (
  <Card>
    <Button>Go</Button>
    <Dialog />
    <Kit.Button>Again</Kit.Button>
  </Card>
);
