import { useEffect } from 'react';

import { Content, Title } from '../../parts/parts';
import { Readout } from '../../readout/readout';
import { Screen } from '../../screen/screen';
import { ScreenTitle } from '../../text/text';
import { Window } from '../../window/window';
import { Notification, NotificationProvider, useNotify } from '../notification';

const NEWS = [
  'The Lost Ferry: the ferryman is found.',
  'The Old Mill: the miller pays 30g.',
];

function Camp() {
  const notify = useNotify();
  // The news as a list, one short sentence each; they show in turn
  useEffect(() => notify(NEWS), [notify]);
  return (
    <Screen>
      <ScreenTitle>Camp</ScreenTitle>
      <Window>
        <Title>Pack</Title>
        <Content>
          <Readout value={45} silent>
            Gold
          </Readout>
        </Content>
      </Window>
    </Screen>
  );
}

/**
 * Coming back to camp with two pieces of news: one notification each, the
 * second when the player's next key or tap takes the first away. Put it on a
 * `Stage`
 */
export function NewsInTurn() {
  return (
    <NotificationProvider>
      <Camp />
      <Notification />
    </NotificationProvider>
  );
}
