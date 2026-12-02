import { Ledger, LedgerRow } from '../../../components/ledger/ledger';
import { Line } from '../../../components/line/line';
import { Meter } from '../../../components/meter/meter';
import { Screen } from '../../../components/screen/screen';
import { SpeechBubble } from '../../../components/speech-bubble/speech-bubble';
import { Tab, TabList, TabPanel, Tabs } from '../../../components/tabs/tabs';
import { Timer } from '../../../components/timer/timer';
import { Window } from '../../../components/window/window';

/**
 * A duel: who says what in a window, the other side's bubble, the
 * pools as a ledger of meters, the clock, and the tabs of a log, in a
 * `Screen`. On the wide stage the bubble and the clock sit between the
 * corners the stage's `Controls` take; on the tall one the bottom clears
 * the bar. Put it on a `Stage`
 */
export function Meeting() {
  return (
    <Screen>
      {/* The wide stage's Controls take the top corners (a 44 CSS pixel
          button, 5 stage pixels in): the bubble and the clock start
          after them. Upright the controls are the bar below */}
      <div className="flex items-start justify-between gap-section px-[calc(44px_+_var(--px)*5_-_--theme(--spacing-edge))] tall:px-0">
        <SpeechBubble
          side="bottom"
          align="start"
          className="w-[calc(var(--px)*120)]"
        >
          Can we circle back on that after lunch?
        </SpeechBubble>
        {/* A frozen moment: `paused`, fixed time and meter values. Drive them from the duel's state */}
        <Timer duration={10000} remaining={4000} paused />
      </div>
      <div className="mt-auto grid grid-cols-[3fr_2fr] gap-section tall:grid-cols-1">
        <Window>
          <div className="grid gap-related">
            <Line variant="secondary" past>
              We need this by Monday.
            </Line>
            <Line>Monday, as in next quarter?</Line>
          </div>
        </Window>
        <Tabs defaultValue="pools">
          <TabList aria-label="Duel">
            <Tab value="pools">Pools</Tab>
            <Tab value="log">Log</Tab>
          </TabList>
          <TabPanel value="pools">
            <Ledger>
              <LedgerRow label="Momentum">
                <Meter aria-label="Momentum" value={3} max={5} />
              </LedgerRow>
              <LedgerRow label="Their momentum">
                <Meter
                  aria-label="Their momentum"
                  value={1}
                  max={5}
                  variant="secondary"
                />
              </LedgerRow>
            </Ledger>
          </TabPanel>
          <TabPanel value="log">
            Nothing said yet: every line lands here.
          </TabPanel>
        </Tabs>
      </div>
    </Screen>
  );
}
