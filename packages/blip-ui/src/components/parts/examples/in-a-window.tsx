import { Button } from '../../button/button';
import { Text } from '../../text/text';
import { Legend, Window } from '../../window/window';
import { Actions, Content, Title, type PartProps } from '../parts';

/** The three parts in a window, which places them */
export function InAWindow(props: PartProps) {
  return (
    <Window>
      <Title {...props} />
      <Content>
        <Text>You can watch it again from the menu.</Text>
      </Content>
      <Actions>
        <Button variant="secondary">Stay</Button>
        <Button>Skip</Button>
      </Actions>
      <Legend keys={[['Esc', 'stay']]} touch="Tap a button" />
    </Window>
  );
}
