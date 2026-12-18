import { Controls, IconToggle, Notification, NotificationProvider, Screen, Stage } from '@sebald/blip-ui';

export const Game = ({ muted, mute }: { muted: boolean; mute: () => void }) => (
  <Stage>
    <NotificationProvider>
      <Screen>…</Screen>
      <Notification />
      <Controls>
        <IconToggle icon="sound" label="Sound" pressed={!muted} onPressedChange={mute} />
      </Controls>
    </NotificationProvider>
  </Stage>
);

export const Corner = () => (
  <>
    <Screen>…</Screen>
    <Controls>…</Controls>
  </>
);
