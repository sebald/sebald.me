'use client';

import {
  Actions,
  Dialog,
  Legend,
  Picker,
  PickerGroup,
  PickerItem,
  Title,
} from '@sebald/blip-ui';

import type { CastId, CastMember, Clue, Incident } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { statementsFor } from '../lib/press';
import { InlineFace, lineStart } from './cast';
import { cn } from './styles.utils';

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * A statement's text with a small face before each person it names, the
 * first time only (IT was in the IT corner), so the link from the name to
 * the cast row works both ways
 */
export const StatementText = ({
  incident,
  clue,
}: {
  incident: Incident;
  clue: Clue;
}) => {
  const named = [clue.subject, 'other' in clue ? clue.other : null]
    .map(id => incident.cast.find(member => member.id === id))
    .filter((member): member is CastMember => member !== undefined);
  if (named.length === 0) return clue.text;
  const pattern = new RegExp(
    `(${named
      .flatMap(({ name }) => [name, lineStart(name)])
      .map(escape)
      .join('|')})`,
  );
  const faced = new Set<CastMember>();
  return clue.text.split(pattern).map((part, i) => {
    const member = named.find(
      ({ name }) => part === name || part === lineStart(name),
    );
    if (!member || i % 2 === 0 || faced.has(member)) return part;
    faced.add(member);
    return (
      <span key={i} className="whitespace-nowrap">
        <InlineFace member={member} />
        {part}
      </span>
    );
  });
};

/** Who is selected, over their statements: the face and the name, never the face alone */
export const SelectedHeader = ({
  incident,
  selected,
  placed,
}: {
  incident: Incident;
  selected: CastId | null;
  placed: boolean;
}) => {
  const member = incident.cast.find(({ id }) => id === selected);
  if (!member) return null;
  return (
    <p className="m-0 w-full text-(--bui-text-bright)">
      <InlineFace member={member} />
      {lineStart(member.name)}
      <span className="text-(--bui-muted)">
        {placed ? ' · placed' : ' · placing'}
      </span>
    </p>
  );
};

interface StatementLinesProps {
  incident: Incident;
  board: BoardState;
  selected: CastId | null;
  /** The statement that lights up its cells */
  focus: number | null;
  /** Only the selected person's, at most this many (the tall stage) */
  limit?: number;
  onPress: (clue: number) => void;
  /** Opens every statement: the way in once File postmortem takes the action bar's slot */
  onAll?: () => void;
  className?: string;
}

/**
 * Witness statements as a list: a press ticks one off (or back on) and
 * lights up the place it names. The selected person's come first
 */
export const StatementLines = ({
  incident,
  board,
  selected,
  focus,
  limit,
  onPress,
  onAll,
  className,
}: StatementLinesProps) => {
  const all = statementsFor(incident, selected);
  const shown =
    limit === undefined
      ? all
      : all
          .filter(({ clue }) => selected === null || clue.subject === selected)
          .slice(0, limit);
  return (
    <ul
      aria-label="Statements"
      className={cn(
        'm-0 grid list-none content-start gap-related p-0',
        className,
      )}
    >
      {shown.map(({ clue, index }) => {
        const ticked = board.ticked.has(index);
        return (
          <li key={index}>
            <button
              type="button"
              aria-pressed={ticked}
              data-focus={focus === index || undefined}
              onClick={() => onPress(index)}
              className={cn(
                'flex w-full cursor-pointer gap-[1ch] text-left text-(--bui-text) outline-none',
                'hover:text-(--bui-text-bright) focus-visible:text-(--bui-text-bright) data-focus:text-(--bui-text-bright)',
                'aria-pressed:text-(--bui-dim)',
              )}
            >
              <span aria-hidden className="w-[1ch] shrink-0">
                {ticked ? '✓' : '·'}
              </span>
              <span className={cn(ticked && 'line-through')}>
                <StatementText incident={incident} clue={clue} />
              </span>
            </button>
          </li>
        );
      })}
      {onAll && shown.length < incident.clues.length && (
        <li>
          <button
            type="button"
            onClick={onAll}
            className="cursor-pointer text-(--bui-muted) outline-none hover:text-(--bui-text-bright) focus-visible:text-(--bui-text-bright)"
          >
            All statements ({incident.clues.length})
          </button>
        </li>
      )}
    </ul>
  );
};

interface StatementsDialogProps {
  incident: Incident;
  board: BoardState;
  selected: CastId | null;
  onTick: (clue: number) => void;
  onClose: () => void;
}

/** Every statement, ticked or not, over the board: S, then Enter ticks one */
export const StatementsDialog = ({
  incident,
  board,
  selected,
  onTick,
  onClose,
}: StatementsDialogProps) => (
  <Dialog open onOpenChange={open => !open && onClose()}>
    <Title>Statements</Title>
    <Actions>
      <Picker>
        {statementsFor(incident, selected).map(({ clue, index }) => (
          <PickerItem
            key={index}
            id={`clue-${index}`}
            onSelect={() => onTick(index)}
          >
            {board.ticked.has(index) ? '✓ ' : '· '}
            <StatementText incident={incident} clue={clue} />
          </PickerItem>
        ))}
        <PickerGroup>
          <PickerItem id="back" variant="back" onSelect={onClose}>
            Back
          </PickerItem>
        </PickerGroup>
      </Picker>
    </Actions>
    <Legend
      keys={[
        ['↑↓', 'choose'],
        ['Enter', 'tick'],
        ['Esc', 'back'],
      ]}
      touch="Tap a statement to tick it"
    />
  </Dialog>
);
