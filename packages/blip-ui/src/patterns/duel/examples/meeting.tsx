import { Ledger, LedgerRow } from '../../../components/ledger/ledger';
import { Line } from '../../../components/line/line';
import { Meter } from '../../../components/meter/meter';
import { Screen } from '../../../components/screen/screen';
import { SpeechBubble } from '../../../components/speech-bubble/speech-bubble';
import { Tab, TabList, TabPanel, Tabs } from '../../../components/tabs/tabs';
import { Timer } from '../../../components/timer/timer';
import { Window } from '../../../components/window/window';

/**
 * A duel: the exchange in a window, the other side's bubble, the clock,
 * the pools and a log under tabs, in a `Screen`. Put it on a `Stage`
 */
export function Meeting() {
  return (
    <Screen>
      <div className="-mx-edge flex items-start justify-between gap-section px-[max(var(--bui-controls-end),--theme(--spacing-edge))]">
        <SpeechBubble
          side="bottom"
          align="start"
          className="max-w-[calc(var(--bui-px)*120)]"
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
