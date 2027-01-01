'use client';

import {
  Heading,
  Ledger,
  LedgerRow,
  Legend,
  Meter,
  Picker,
  PickerItem,
  Text,
  usePixels,
  Window,
} from '@sebald/blip-ui';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { LOOKS, MODES, MODE_LABELS } from '../lib/characters';
import { type PairId, ROLE_LABELS, RUN_VERDICTS, inTurn } from '../lib/lines';
import { formatScore, resultCardText, resultModel } from '../lib/result';
import type { SavedRun } from '../lib/save';
import { LEAST } from '../lib/shape';
import { PLAYER_SHEETS, type SheetId } from '../lib/sprites';
import { LAYOUT } from '../lib/stage';
import { canShareImage } from './can-share';
import { Controls, useBack } from './controls';
import { Backdrop } from './frame';
import { ArenaPortrait } from './portrait';
import { Stage, px } from './stage';
import { cn } from './styles.utils';
import { useTrack } from './tracking';
import { shapeOf } from './window-shape';

interface ResultScreenProps {
  run: SavedRun;
  glossary: readonly PairId[];
  onBack: () => void;
  onNewRun?: () => void;
}

const noChange = () => () => {};

const FACE = { wide: 72, tall: 48 };

const RunPortrait = ({ sheet }: { sheet: SheetId }) => {
  const { tall } = usePixels();
  return (
    <span
      className="block bg-(--pb-frame-inner)"
      style={{
        boxShadow: `0 0 0 ${px(2)} var(--pb-frame), 0 0 0 ${px(3)} var(--pb-ink)`,
      }}
    >
      <ArenaPortrait
        who={sheet}
        size={FACE[tall ? 'tall' : 'wide']}
        cut="head"
      />
    </span>
  );
};

const PoolMeter = ({ value, max }: { value: number; max: number }) => {
  const { tall } = usePixels();
  return (
    <Meter
      aria-hidden
      value={value}
      max={max}
      size={tall ? 'compact' : 'default'}
    />
  );
};

/** The card's width on the wide stage: the least one's, but for its edges */
const WIDE_CARD = LEAST.width - 6;

/**
 * Held upright, the least height in CSS pixels at which everything and the
 * whole menu fit (measured: about 745 on a phone 390 wide). The text keeps
 * its size whatever the stage's scale, so not in stage pixels
 */
const ROOMY = 750;

interface ResultContentProps {
  run: SavedRun;
  model: ReturnType<typeof resultModel>;
  sharing: boolean;
  copied: boolean;
  sent: 'shared' | 'saved' | null;
  copy: () => void;
  share: () => void;
  back: ReturnType<typeof useBack>;
  onBack: () => void;
  onNewRun?: () => void;
}

export const ResultScreen = ({
  run,
  glossary,
  onBack,
  onNewRun,
}: ResultScreenProps) => {
  const model = useMemo(() => resultModel(run, glossary), [run, glossary]);
  const [copied, setCopied] = useState(false);
  // The picture: shared through the sheet where there is one, else saved.
  // Read on the client only, so the server's render hydrates with the
  // same menu
  const sharing = useSyncExternalStore(noChange, canShareImage, () => false);
  const [sent, setSent] = useState<'shared' | 'saved' | null>(null);
  // Drawn as the screen opens, so a press opens the share sheet synchronously
  // in the user gesture (Safari's window is short). Loaded on demand so the
  // result-card renderer stays out of the opening bundle
  type ShareModule = typeof import('./share');
  const ready = useRef<{
    shareResult: ShareModule['shareResult'];
    blob?: Blob;
  } | null>(null);
  const pending = useRef<Promise<{
    shareResult: ShareModule['shareResult'];
    blob?: Blob;
  }> | null>(null);
  useEffect(() => {
    let live = true;
    ready.current = null;
    const job = import('./share').then(async mod => {
      const blob = await mod
        .resultImage({ run, glossary })
        .catch(() => undefined);
      const settled = { shareResult: mod.shareResult, blob };
      if (live) ready.current = settled;
      return settled;
    });
    pending.current = job;
    void job.catch(() => {
      if (pending.current === job) pending.current = null;
    });
    return () => {
      live = false;
    };
  }, [run, glossary]);
  // One share at a time: a second press while a sheet is open would fail
  const busy = useRef(false);
  const track = useTrack();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(resultCardText(run, glossary));
      setCopied(true);
      track({ type: 'result:share', method: 'copied', finished: run.finished });
    } catch {
      setCopied(false);
    }
  };

  const share = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const prepared = ready.current;
      const done = prepared
        ? await prepared.shareResult(
            { run, glossary },
            { picture: prepared.blob },
          )
        : await (
            pending.current ??
            import('./share').then(mod => ({
              shareResult: mod.shareResult,
              blob: undefined as Blob | undefined,
            }))
          ).then(({ shareResult, blob }) =>
            shareResult({ run, glossary }, { picture: blob }),
          );
      setSent(done === 'cancelled' ? null : done);
      if (done !== 'cancelled')
        track({ type: 'result:share', method: done, finished: run.finished });
    } catch {
      setSent(null);
    } finally {
      busy.current = false;
    }
  };

  const back = useBack(onBack);

  return (
    <Stage label="Pushback, result">
      <ResultContent
        run={run}
        model={model}
        sharing={sharing}
        copied={copied}
        sent={sent}
        copy={copy}
        share={share}
        back={back}
        onBack={onBack}
        onNewRun={onNewRun}
      />
    </Stage>
  );
};

const ResultContent = ({
  run,
  model,
  sharing,
  copied,
  sent,
  copy,
  share,
  back,
  onBack,
  onNewRun,
}: ResultContentProps) => {
  const measure = usePixels();
  const shape = shapeOf(measure);
  const short = measure.tall && measure.rows * measure.scale < ROOMY;

  const { panel } = LAYOUT;
  const name = LOOKS[run.role][run.look].name;
  const verdict = inTurn(
    RUN_VERDICTS[model.finished ? 'shipped' : 'offline'],
    run.attempts,
  );

  const menu = (
    <Picker label="Result" className="w-[14em] tall:w-full">
      {sharing ? (
        <PickerItem id="share" onSelect={share}>
          {sent === 'shared' ? 'Shared' : 'Share…'}
        </PickerItem>
      ) : (
        <>
          <PickerItem id="copy" onSelect={copy}>
            {copied ? 'Copied' : 'Copy result'}
          </PickerItem>
          <PickerItem id="image" onSelect={share}>
            {sent === 'saved' ? 'Saved' : 'Save image'}
          </PickerItem>
        </>
      )}
      {onNewRun && (
        <PickerItem id="new" onSelect={onNewRun}>
          New run
        </PickerItem>
      )}
      <PickerItem id="back" variant="back" onSelect={onBack}>
        Back to the roster
      </PickerItem>
    </Picker>
  );

  return (
    <>
      {shape && <Backdrop />}
      <div
        className={cn(
          'absolute',
          shape && 'inset-0 flex items-center justify-center',
        )}
        style={
          shape
            ? undefined
            : {
                left: px(panel.x),
                top: px(panel.x),
                width: px(panel.width),
                bottom: `calc(var(--bui-bar) + ${px(panel.x)})`,
              }
        }
      >
        <Window
          className={shape ? undefined : 'size-full'}
          // Wide enough for the menu beside the numbers: under them it would
          // not fit a low window
          style={shape ? { width: px(WIDE_CARD) } : undefined}
        >
          <div className="flex gap-[calc(var(--px)*10)] px-[calc(var(--px)*2)] pt-[calc(var(--px)*2)] tall:grid tall:grid-cols-[auto_1fr] tall:gap-x-[calc(var(--px)*14)] tall:gap-y-[calc(var(--px)*5)]">
            <div className="grid shrink-0 content-start justify-items-center gap-[calc(var(--px)*3)] tall:row-span-2">
              <RunPortrait sheet={PLAYER_SHEETS[run.role][run.look]} />
              <div className="mt-[calc(var(--px)*2)] grid justify-items-center tall:mt-[calc(var(--px)*4)]">
                <Heading>{name}</Heading>
                <Text>{ROLE_LABELS[run.role]}</Text>
              </div>
            </div>
            <div className="grid min-w-0 flex-1 content-start gap-[calc(var(--px)*5)] tall:contents">
              <div className="grid gap-[calc(var(--px)*1)]">
                <Heading
                  className={
                    model.finished
                      ? 'text-[1.15em] tracking-[0.1em] text-(--pb-gold) uppercase'
                      : 'text-[1.15em] tracking-[0.1em] text-(--pb-stamp) uppercase'
                  }
                >
                  {verdict}
                </Heading>
                <Text>
                  {model.finished
                    ? 'Stakeholder beaten'
                    : 'Stakeholder took it offline'}
                </Text>
              </div>
              <div className="flex items-baseline gap-[1ch]">
                <span className="text-[1.8em] leading-none font-bold text-(--pb-heading) tabular-nums">
                  {formatScore(model.score)}
                </span>
                <span className="text-(--pb-muted)">
                  {MODE_LABELS[model.mode]} ×{MODES[model.mode].rules.score}
                </span>
              </div>
              <Ledger
                className={cn(
                  'tall:col-span-full tall:mt-[calc(var(--px)*6)]',
                  short &&
                    'grid-cols-[minmax(max-content,1fr)_minmax(0,1fr)] gap-x-[calc(var(--px)*10)]',
                )}
              >
                {model.rows.map(([label, value], i) => (
                  <LedgerRow key={i} label={label}>
                    {value}
                  </LedgerRow>
                ))}
              </Ledger>
            </div>
            {shape && <div className="shrink-0 self-end">{menu}</div>}
          </div>

          <div className="mt-[calc(var(--px)*12)] px-[calc(var(--px)*2)]">
            {/* Held upright, a pool is its name, what was missed and its
              count, then its meter across the window: the meter's cells
              are a fixed width, so nothing sits beside it, and the list
              under it keeps its rows on a phone. A short one goes without
              the meters: they say what the counts say */}
            <dl className="m-0 grid grid-cols-[auto_auto_1fr_auto] items-center gap-x-[calc(var(--px)*5)] gap-y-[calc(var(--px)*2)] tall:grid-flow-row-dense tall:grid-cols-[auto_1fr_auto]">
              <div className="contents">
                <dt className="col-span-2 mb-[calc(var(--px)*1)] font-semibold text-(--pb-heading)">
                  Glossary
                </dt>
                <dd className="col-span-2 m-0 mb-[calc(var(--px)*1)] font-semibold text-(--pb-heading) tabular-nums tall:col-span-1 tall:col-start-3 tall:text-right">
                  {model.glossary.collected}/{model.glossary.total}
                </dd>
              </div>
              {model.pools.map(pool => (
                <div key={pool.role} className="contents">
                  <dt className="min-w-[8ch]">{ROLE_LABELS[pool.role]}</dt>
                  {!short && (
                    <dd className="m-0 flex tall:col-span-full">
                      <PoolMeter value={pool.collected} max={pool.total} />
                    </dd>
                  )}
                  <dd className="m-0 text-(--pb-heading) tabular-nums tall:col-start-3 tall:text-right">
                    {pool.collected}/{pool.total}
                  </dd>
                  <dd className="m-0 text-right tall:col-start-2">
                    <Text size="small">
                      {pool.missed === 0
                        ? 'none missed'
                        : `${pool.missed} missed`}
                    </Text>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Held upright, across the window, its rows in line with the
            ledger's. On a stage too short for everything the list takes
            the cut and scrolls (`min-h-0` down to the Picker), the readout
            above keeps its size */}
          {!shape && (
            <div className="mt-auto flex min-h-0 flex-col px-[calc(var(--px)*2)] pt-[calc(var(--px)*4)]">
              {menu}
            </div>
          )}
          <Legend
            keys={[
              ['↑↓', 'choose'],
              ['Enter', 'confirm'],
              ['Esc', 'back'],
            ]}
            touch="Tap a line"
          />
        </Window>
      </div>
      <Controls escape={{ kind: 'back', onPress: back }} />
    </>
  );
};
