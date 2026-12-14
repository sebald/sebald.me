import { usePixels } from '../../../providers/pixels';
import { Button } from '../../button/button';
import { Screen } from '../../screen/screen';
import { Heading, Text } from '../../text/text';
import { Window } from '../../window/window';
import { Stage, type StageProps } from '../stage';

/** What the stage tells its pieces, in a window as any text on the stage */
const Readout = () => {
  const { scale, tall, rows, crop, crisp, backing } = usePixels();
  return (
    <Window>
      <Text>
        {`${scale}x, ${rows} rows, ${tall ? 'tall' : 'wide'}, crop ${crop}, backing ${backing}${crisp ? ', crisp' : ''}`}
      </Text>
    </Window>
  );
};

/**
 * Fitted to the viewport, as a game uses it: 3x where there is room, less
 * below, tall on a phone held upright, `turned` on one held sideways. Set
 * `scale` and it stays at that scale instead
 */
export function Fitted(props: Partial<StageProps>) {
  return (
    <Stage
      label="Stage"
      turned={
        <>
          <Text variant="call">Turn your phone upright.</Text>
          <Text variant="hint">The meeting will wait.</Text>
        </>
      }
      {...props}
    >
      <Screen variant="centered">
        <Heading>Pushback</Heading>
        <Button>Start</Button>
        <Readout />
      </Screen>
    </Stage>
  );
}
