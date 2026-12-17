import { Controls, IconToggle, Screen, ScreenTitle, Window } from '@sebald/blip-ui';

export const Camp = ({ muted, mute }: { muted: boolean; mute: () => void }) => (
  <div>
    <Screen>
      <ScreenTitle>Camp</ScreenTitle>
      <Window>
        <Controls>
          <IconToggle icon="sound" label="Sound" pressed={!muted} onPressedChange={mute} />
        </Controls>
      </Window>
    </Screen>
    <Controls>
      <IconToggle icon="sound" label="Sound" pressed={!muted} onPressedChange={mute} />
    </Controls>
  </div>
);

// expect: C-STAGE-10 @ 8
// expect: C-STAGE-10 @ 13
