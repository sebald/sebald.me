'use client';

import {
  type ComponentType,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { LISTED } from '../incidents/listed';
import { type ScreenName, saveErased } from '../lib/events';
import type { IncidentId } from '../lib/incident';
import {
  DAY_ONE,
  endsInFull,
  FIRST,
  continueTarget,
  advanceBeats,
  countHint,
  countMiss,
  countRejection,
  hasMadeMaybe,
  hasProgress,
  inProgress,
  isComplete,
  keepBoard,
  keepSaid,
  nextUp,
  onboarded,
  playFor,
  resolveIncident,
  restartIncident,
  skipOnboarding,
  startIncident,
  statusOf,
  wouldCountHint,
} from '../lib/progress';
import {
  DRAFTS_SAVE_KEY,
  type Run,
  SAVE_KEY,
  type Save,
  type SavedBoard,
  emptySave,
  fromSaved,
  loadSave,
  writeSave,
} from '../lib/save';
import type { ListPlace } from './incident-list';
import { useLastPress } from './last-press';
import {
  Loading,
  LoadingClosing,
  LoadingScreens,
  useInBrowser,
} from './loading';
import type { RevealPace } from './reveal-parts';
import { TitleScreen } from './title';
import { Untracked, useTrack } from './tracking';
import { useScreens } from './use-screens';

interface Outcome {
  run: Run;
  best: boolean;
  assisted: boolean;
  /** It was the last one not yet resolved */
  completes: boolean;
  pace: RevealPace;
}

type Screen =
  | { name: 'title' }
  | { name: 'incidents' }
  | { name: 'briefing'; id: IncidentId }
  | {
      name: 'board';
      id: IncidentId;
      /** Its ending plays: the run is saved and no longer in progress, so its board is kept here */
      solved?: Outcome & { board: SavedBoard };
    }
  | ({
      name: 'result';
      id: IncidentId;
      /** The player cut the board's part of the ending short */
      skipped: boolean;
    } & Outcome)
  | { name: 'closing' };

interface ShelfProps {
  /** The drafts' files, in place of the game's own incidents */
  files?: readonly unknown[];
  saveKey: string;
  /** Back from the drafts: the host has been told already that the game opened */
  back?: boolean;
  /** The drafts: they start at their list, none is locked, and leaving it goes here */
  onLeave?: () => void;
  /** Opens the drafts */
  onDrafts?: () => void;
}

/** A set of incidents with its screens and its save: every change is written at once */
const Shelf = ({
  files,
  saveKey,
  back = false,
  onLeave,
  onDrafts,
}: ShelfProps) => {
  useLastPress();
  const drafts = onLeave !== undefined;
  const screens = useScreens();
  const incidents = useMemo(
    () => (files ? screens?.parseIncidents(files) : screens?.INCIDENTS) ?? [],
    [files, screens],
  );
  const incidentById = (id: IncidentId) =>
    incidents.find(incident => incident.id === id);
  const [save, setSave] = useState<Save>(() => loadSave(undefined, saveKey));
  const saveRef = useRef(save);
  /** Whether it changed anything */
  const update = useCallback(
    (change: (save: Save) => Save) => {
      const next = change(saveRef.current);
      if (next === saveRef.current) return false;
      saveRef.current = next;
      writeSave(next, undefined, saveKey);
      setSave(next);
      return true;
    },
    [saveKey],
  );

  const [first] = useState<Screen>(
    drafts ? { name: 'incidents' } : { name: 'title' },
  );
  const [screen, setScreen] = useState(first);
  const opened = useRef(back);
  const [splash, setSplash] = useState(!back);
  const track = useTrack();
  /** Where the list was left for an incident; from the title it starts anew */
  const [place, setPlace] = useState<ListPlace>();
  const [peeked, setPeeked] = useState<IncidentId | null>(null);
  /** Day One was just solved: the question waits for the screen after its result */
  const [offering, setOffering] = useState(false);

  const assistedResult = screen.name === 'result' && screen.assisted;
  const lastShown = useRef<ScreenName | null>(null);
  useEffect(() => {
    if (!opened.current) {
      opened.current = true;
      track({ type: 'game:open', returning: hasProgress(saveRef.current) });
    }
    if (screen.name === lastShown.current) return;
    lastShown.current = screen.name;
    if (assistedResult) return;
    track({ type: 'screen', name: screen.name });
  }, [screen.name, assistedResult, track]);

  const toTitle = useCallback(() => {
    setPlace(undefined);
    setScreen({ name: 'title' });
  }, []);
  const toIncidents = useCallback(() => setScreen({ name: 'incidents' }), []);

  const [Closing, setClosing] = useState<ComponentType<{
    onClose: () => void;
  }> | null>(null);
  /** Most players never see it, so it is not among the `screens` */
  const loadClosing = () =>
    import('./closing').then(module => setClosing(() => module.Closing));
  const toClosing = () => {
    setPlace(undefined);
    setScreen({ name: 'closing' });
    // Nobody waits for it: without it the list it leads to
    loadClosing().catch(toIncidents);
  };

  const brief = (id: IncidentId) => setScreen({ name: 'briefing', id });

  const start = (id: IncidentId) => {
    const incident = incidentById(id);
    if (!incident) return;
    track({
      type: 'incident:start',
      incident: id,
      severity: incident.severity,
      replay: statusOf(saveRef.current, id, drafts) === 'resolved',
    });
    update(current => startIncident(current, id, drafts));
    setScreen({ name: 'board', id });
  };

  const skip = () => {
    track({ type: 'onboarding:skip' });
    update(skipOnboarding);
    if (incidentById(FIRST)) brief(FIRST);
    else toIncidents();
  };

  if (screen.name === 'title') {
    const target = continueTarget(save, LISTED);
    const title = (
      <TitleScreen
        splash={splash}
        onPlay={() => setSplash(false)}
        start={hasProgress(save) ? 'continue' : 'start'}
        done={target === null}
        onContinue={() => {
          if (!target) return;
          if (target.resume) setScreen({ name: 'board', id: target.id });
          else brief(target.id);
        }}
        onIncidents={toIncidents}
        onErase={() => {
          track(saveErased(saveRef.current));
          update(emptySave);
          setPeeked(null);
        }}
        onDrafts={onDrafts}
      />
    );
    return screen === first && !back ? (
      <div data-first-screen>{title}</div>
    ) : (
      title
    );
  }
  if (!screens) return <LoadingScreens />;

  const offer = offering && (
    <screens.InstallAsk onDone={() => setOffering(false)} />
  );

  switch (screen.name) {
    case 'incidents':
      return (
        <screens.IncidentList
          incidents={incidents}
          save={save}
          drafts={drafts}
          place={place}
          onOpen={from => {
            setPlace(from);
            brief(from.id);
          }}
          onClosing={
            !drafts && isComplete(save, incidents) ? toClosing : undefined
          }
          onBack={onLeave ?? toTitle}
        >
          {offer}
        </screens.IncidentList>
      );
    case 'briefing': {
      const incident = incidentById(screen.id);
      if (!incident) return null;
      return (
        <screens.Briefing
          key={incident.id}
          incident={incident}
          playing={inProgress(save, incident.id)}
          resolved={statusOf(save, incident.id) === 'resolved'}
          onStart={() => start(incident.id)}
          onContinue={() => setScreen({ name: 'board', id: incident.id })}
          onBack={toIncidents}
          onSkip={
            incident.id === DAY_ONE && !onboarded(save) ? skip : undefined
          }
        >
          {offer}
        </screens.Briefing>
      );
    }
    case 'board': {
      const incident = incidentById(screen.id);
      const { solved } = screen;
      const board = solved?.board ?? save.incidents[screen.id]?.current?.board;
      if (!incident || !board) return null;
      const id = incident.id;
      const assisted = peeked === id;
      const about = { incident: id, severity: incident.severity };
      return (
        <Untracked when={assisted}>
          <screens.BoardScreen
            key={id}
            incident={incident}
            board={fromSaved(incident, board)}
            onChange={board => update(saved => keepBoard(saved, id, board))}
            onHint={hint => {
              const counted = update(saved => countHint(saved, id, hint));
              if (counted && !assisted)
                track({
                  type: 'hint:use',
                  ...about,
                  hints: saveRef.current.incidents[id]?.current?.hints ?? 0,
                });
            }}
            costs={hint => wouldCountHint(saveRef.current, id, hint)}
            said={save.said}
            hasMadeMaybe={hasMadeMaybe(save)}
            onSaid={line => update(saved => keepSaid(saved, line))}
            onMiss={() => {
              const at = saveRef.current.incidents[id]?.current;
              if (!at) return;
              const counted = update(saved =>
                countMiss(saved, id, fromSaved(incident, at.board)),
              );
              if (counted && !assisted)
                track({
                  type: 'board:miss',
                  ...about,
                  misses: saveRef.current.incidents[id]?.current?.misses ?? 0,
                });
            }}
            onWrongGuess={() => {
              update(saved => countRejection(saved, id));
              if (!assisted)
                track({
                  type: 'postmortem:reject',
                  ...about,
                  reason: 'culprit',
                });
            }}
            pace={endsInFull(save, id) ? 'full' : 'short'}
            onSolve={() => {
              const before = saveRef.current;
              const at = before.incidents[id]?.current;
              const resolution = resolveIncident(before, id);
              if (!at || !resolution) return;
              const { run, best } = resolution;
              if (!assisted) {
                update(() =>
                  id === DAY_ONE
                    ? advanceBeats(
                        resolution.save,
                        screens.DAY_ONE_BEATS.length,
                      )
                    : resolution.save,
                );
                track({
                  type: 'incident:resolve',
                  ...about,
                  timeMs: run.timeMs,
                  hints: run.hints,
                  rejected: run.rejected,
                  misses: run.misses,
                });
                if (id === DAY_ONE) {
                  track({ type: 'onboarding:finish' });
                  // Solved for the first time: who had finished it before is not asked
                  if (!before.incidents[id]?.best) setOffering(true);
                }
              }
              const completes =
                !assisted &&
                !drafts &&
                !isComplete(before, incidents) &&
                isComplete(saveRef.current, incidents);
              if (completes) loadClosing().catch(() => {});
              setScreen({
                name: 'board',
                id,
                solved: {
                  board: at.board,
                  run,
                  best: best && !assisted,
                  assisted,
                  completes,
                  pace: endsInFull(before, id) ? 'full' : 'short',
                },
              });
            }}
            onResolve={skipped => {
              if (!solved) return;
              const { board: _board, ...result } = solved;
              setScreen({ name: 'result', id, skipped, ...result });
            }}
            onPlayed={ms => update(saved => playFor(saved, id, ms))}
            onRestart={() => {
              setPeeked(null);
              update(saved => restartIncident(saved, id));
            }}
            onPeek={() => setPeeked(id)}
            onLeave={toIncidents}
            onSkip={id === DAY_ONE ? skip : undefined}
            beats={id === DAY_ONE ? save.onboarding.beats : undefined}
            onBeats={done => update(saved => advanceBeats(saved, done))}
          />
        </Untracked>
      );
    }
    case 'result': {
      const incident = incidentById(screen.id);
      if (!incident) return null;
      const next =
        (screen.id === DAY_ONE && incidentById(FIRST)) ||
        nextUp(save, incidents, drafts);
      return (
        <Untracked when={screen.assisted}>
          <screens.Result
            incident={incident}
            run={screen.run}
            best={screen.best}
            assisted={screen.assisted}
            pace={screen.pace}
            skipped={screen.skipped}
            next={screen.assisted ? null : (next ?? null)}
            onNext={() => {
              if (!next) return;
              setPlace(from => from && { ...from, id: next.id });
              brief(next.id);
            }}
            onClosing={screen.completes ? toClosing : undefined}
            onIncidents={toIncidents}
          />
        </Untracked>
      );
    }
    case 'closing':
      return Closing ? <Closing onClose={toIncidents} /> : <LoadingClosing />;
  }
};

interface PostmortemProps {
  /** `GameProps.drafts` */
  drafts?: readonly unknown[];
}

/**
 * The game, or in the server's page what shows until its code is there: the
 * save is only in the browser. Rendered by the server at all, so the page
 * names the game's code and the browser loads it along with the page's own
 */
export const Postmortem = (props: PostmortemProps) => {
  const inBrowser = useInBrowser();
  return inBrowser ? <Shelves {...props} /> : <Loading />;
};

/** The game's own incidents, or the drafts in their place, which count for nothing */
const Shelves = ({ drafts: files }: PostmortemProps) => {
  const [drafting, setDrafting] = useState(false);
  const [back, setBack] = useState(false);
  if (drafting && files)
    return (
      <Untracked when>
        <Shelf
          key="drafts"
          files={files}
          saveKey={DRAFTS_SAVE_KEY}
          onLeave={() => {
            setBack(true);
            setDrafting(false);
          }}
        />
      </Untracked>
    );
  return (
    <Shelf
      key="shipped"
      saveKey={SAVE_KEY}
      back={back}
      onDrafts={files?.length ? () => setDrafting(true) : undefined}
    />
  );
};
