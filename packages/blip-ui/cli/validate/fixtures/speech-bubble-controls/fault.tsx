import { Button, SpeechBubble } from '@sebald/blip-ui';

export const Talk = () => (
  <SpeechBubble side="top">
    Pick one.
    <Button>Pick</Button>
    <a href="#more">More</a>
  </SpeechBubble>
);

// expect: C-SPEECH-BUBBLE-3 @ 6
// expect: C-SPEECH-BUBBLE-3 @ 7
