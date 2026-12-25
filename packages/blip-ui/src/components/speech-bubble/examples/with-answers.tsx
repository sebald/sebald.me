import { Button } from '../../button/button';
import { Actions } from '../../parts/parts';
import { SpeechBubble } from '../speech-bubble';

/** The answers to what is said, in the bubble: words in ink, the main one first */
export function WithAnswers() {
  return (
    <SpeechBubble side="bottom" align="start">
      Finn is in the kitchen, so nobody else can be.
      <Actions>
        <Button>Mark Finn’s cells</Button>
        <Button variant="secondary">Got it</Button>
      </Actions>
    </SpeechBubble>
  );
}
