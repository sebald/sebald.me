'use client';

import {
  Actions,
  Content,
  Ledger,
  LedgerRow,
  Legend,
  Picker,
  PickerGroup,
  PickerItem,
  ScreenTitle,
  Title,
  Window,
  useKeys,
  usePixels,
  useReducedMotion,
} from '@sebald/blip-ui';
import { useRef, useState, useSyncExternalStore } from 'react';

import { DAY_ONE_GOODBYE } from '../incidents/day-one';
import { lastLine, outcomeText, solvedText } from '../lib/ending';
import type { Incident } from '../lib/incident';
import { DAY_ONE, hintsCount, missesCount } from '../lib/progress';
import type { Run } from '../lib/save';
import { shareText } from '../lib/share';
import { formatTime } from '../lib/verdict';
import { GhostFace } from './cast';
import { Controls } from './controls';
import { Tailless } from './ghost';
import { SEVERITY_LABELS } from './incidents';
import { Reveal } from './reveal';
import { RevealScene, ROOT_CAUSE, RootCause } from './reveal-scene';
import { Page, SHORT_ROWS, Stage } from './stage';
import { cn } from './styles.utils';
import { useTrack } from './tracking';

/**
 * With fewer rows (a 375 by 667 phone in a browser) the card leaves out the
 * picture, which the scene just showed, and Incidents, which Back opens too
 */
const FULL_ROWS = 500;

const noChange = () => () => {};

const canShareText = () =>
  typeof navigator !== 'undefined' && typeof navigator.share === 'function';

interface ResultProps {
  incident: Incident;
  run: Run;
  /** Whether this run is now the incident's best */
  best: boolean;
  /** Solved with the solution shown (`GameProps.cheats`): nothing was saved */
  assisted?: boolean;
  /** The incident to go on with, if any */
  next: Incident | null;
  onNext: () => void;
  /** Set on the incident that completes the list: the closing screen is what comes next */
  onClosing?: () => void;
  onIncidents: () => void;
}

/**
 * The incident's postmortem: how it went, then the scene's last picture
 * with who it was and why, and the numbers: the time, which the hidden
 * clock shows only here, the hints and what went wrong on the way
 */
const Card = ({
  incident,
  run,
  best,
  assisted = false,
  next,
  onNext,
  onClosing,
  onIncidents,
}: ResultProps) => {
  const { tall, rows } = usePixels();
  const short = tall && rows < SHORT_ROWS;
  const tiny = tall && rows < FULL_ROWS;
  const culprit = incident.cast.find(member => member.id === incident.culprit)!;
  useKeys({ Escape: onIncidents });
  const track = useTrack();
  // Read on the client only, so the server's render hydrates with the same menu
  const sheet = useSyncExternalStore(noChange, canShareText, () => false);
  const [sent, setSent] = useState<'shared' | 'copied' | null>(null);
  // One share at a time: a second press while a sheet is open would fail
  const busy = useRef(false);
  const handed = (method: 'shared' | 'copied') => {
    setSent(method);
    track({
      type: 'result:share',
      method,
      incident: incident.id,
      severity: incident.severity,
    });
  };
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      handed('copied');
    } catch {
      setSent(null);
    }
  };
  const share = async () => {
    if (busy.current) return;
    busy.current = true;
    const text = shareText(incident, run);
    try {
      if (!sheet) return await copy(text);
      try {
        await navigator.share({ text });
        handed('shared');
      } catch (error) {
        if (!(error instanceof DOMException && error.name === 'AbortError'))
          await copy(text);
      }
    } finally {
      busy.current = false;
    }
  };
  return (
    <>
      <Page>
        <ScreenTitle
          blurb={`${incident.id}${short ? '' : ` ${incident.title}`}, ${SEVERITY_LABELS[incident.severity]}, ${assisted ? 'solution shown, not saved' : best ? 'best run' : 'resolved'}`}
        >
          {outcomeText(incident, run)}
        </ScreenTitle>
        <Window className="not-tall:max-w-[calc(var(--px)*304)]">
          <Title className={tall ? 'sr-only' : undefined}>Postmortem</Title>
          {/* The hidden title above leaves its gap on a tall stage */}
          <Content className="tall:mt-0!">
            {/* The menu below has to show without scrolling: the numbers
                beside the picture on a wide stage, under it on a tall one */}
            <div
              className={cn(
                'flex gap-regular tall:flex-wrap',
                tiny ? 'gap-y-0' : 'tall:gap-y-related',
              )}
            >
              {!tiny && (
                <Reveal
                  scene={incident.revealScene}
                  culprit={culprit}
                  pose="win"
                  height={92}
                  className="w-[calc(var(--px)*100)] shrink-0 tall:w-[calc(var(--px)*76)]"
                >
                  <RootCause />
                </Reveal>
              )}
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-related tall:contents">
                <div
                  className={cn(
                    'flex flex-col tall:min-w-[50%] tall:flex-1 tall:self-center',
                    !tiny && 'gap-related',
                  )}
                >
                  <p className="m-0 text-(--bui-text-bright)">
                    {solvedText(incident)}
                  </p>
                  <p className="m-0 text-(--bui-muted)">{lastLine(incident)}</p>
                </div>
                <p className="sr-only">{ROOT_CAUSE}</p>
                <div className="tall:w-full">
                  <Ledger>
                    <LedgerRow label="Time">{formatTime(run.timeMs)}</LedgerRow>
                    <LedgerRow label="Hints">
                      {hintsCount(incident.id) ? run.hints : 'free'}
                    </LedgerRow>
                    <LedgerRow label="Wrong person named">
                      {run.rejected === 0 ? 'none!' : run.rejected}
                    </LedgerRow>
                    {missesCount(incident.id) && (
                      <LedgerRow label="Wrong full boards">
                        {run.misses === 0 ? 'none!' : run.misses}
                      </LedgerRow>
                    )}
                  </Ledger>
                  {incident.id === DAY_ONE && (
                    <div className="mt-related">
                      <Tailless>
                        <GhostFace size="small" />
                        {DAY_ONE_GOODBYE}
                      </Tailless>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Content>
          <Actions>
            <Picker>
              {onClosing ? (
                <PickerItem id="closing" variant="accent" onSelect={onClosing}>
                  Check the fridge
                </PickerItem>
              ) : (
                next && (
                  <PickerItem id="next" variant="accent" onSelect={onNext}>
                    {`Next: ${next.title}`}
                  </PickerItem>
                )
              )}
              <PickerGroup>
                <PickerItem id="share" onSelect={share}>
                  {sent === 'shared'
                    ? 'Shared'
                    : sent === 'copied'
                      ? 'Copied'
                      : sheet
                        ? 'Share…'
                        : 'Copy result'}
                </PickerItem>
                {!tiny && (
                  <PickerItem id="incidents" onSelect={onIncidents}>
                    Incidents
                  </PickerItem>
                )}
              </PickerGroup>
            </Picker>
          </Actions>
          {!short && (
            <Legend
              keys={[
                ['↑↓', 'choose'],
                ['Enter', 'confirm'],
                ['Esc', 'incidents'],
              ]}
              touch="Tap a line"
            />
          )}
        </Window>
      </Page>
      <Controls escape={{ kind: 'back', onPress: onIncidents }} />
    </>
  );
};

/** The culprit's scene, then the card; with reduced motion the card alone, which shows the scene's last picture */
export const Result = (props: ResultProps) => {
  const { incident } = props;
  const [told, setTold] = useState(useReducedMotion());
  return (
    <Stage name="Result" wholeWindow>
      {told ? (
        <Card {...props} />
      ) : (
        <RevealScene
          incident={incident}
          culprit={incident.cast.find(({ id }) => id === incident.culprit)!}
          onDone={() => setTold(true)}
        />
      )}
    </Stage>
  );
};
