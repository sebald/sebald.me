import { Actions, Button, SpeechBubble } from '@sebald/blip-ui';

export const Talk = () => (
  <>
    <SpeechBubble side="top">
      Pick <em>one</em>.
    </SpeechBubble>
    <Button>Pick</Button>
  </>
);

export const Answered = () => (
  <SpeechBubble side="top">
    Finn is in the kitchen.
    <Actions>
      <Button>Mark it</Button>
      <Button variant="secondary">Got it</Button>
    </Actions>
  </SpeechBubble>
);
