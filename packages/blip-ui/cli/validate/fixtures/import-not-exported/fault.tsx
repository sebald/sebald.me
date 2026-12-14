import { Button, Card } from '@sebald/blip-ui';
import Blip from '@sebald/blip-ui';

export const Pair = () => (
  <Card>
    <Button>Go</Button>
    <Blip />
  </Card>
);

// expect: X-IMPORT-1 @ 1
// expect: X-IMPORT-1 @ 2
