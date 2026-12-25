import {
  ActionBar,
  ActionBarButton,
  ActionBarGroup,
  ActionBarMenu,
  MenuDivider,
  MenuItem,
  MenuSwitch,
  usePixels,
  useSound,
} from '@sebald/blip-ui';

import { pointAt } from './floating-ghost';
import type { Asked } from './more';
import { setShowNames, useShowNames } from './switches';

export interface BoardActionsProps {
  short: boolean;
  canUndo: boolean;
  canRedo: boolean;
  canHint: boolean;
  /** How many statements there are to open: none yet at the start of Day One */
  statementCount: number;
  /** Whether More is open */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUndo: () => void;
  onRedo: () => void;
  onHint: () => void;
  onStatements: () => void;
  onAsk: (asked: Asked) => void;
  onLeave: () => void;
  canSkip: boolean;
}

/** The board's one bar of controls: Undo and Redo, Hint, Statements on a phone, More */
export const BoardActions = ({
  short,
  canUndo,
  canRedo,
  canHint,
  statementCount,
  open,
  onOpenChange,
  onUndo,
  onRedo,
  onHint,
  onStatements,
  onAsk,
  onLeave,
  canSkip,
}: BoardActionsProps) => {
  const { tall } = usePixels();
  const { settings, toggle } = useSound();
  const allNames = useShowNames();
  return (
    <ActionBar
      variant="framed"
      aria-label="Actions"
      // The room goes to the statements there
      className={short ? 'py-0' : undefined}
    >
      <ActionBarGroup>
        <ActionBarButton
          icon="undo"
          label="Undo"
          keys="U"
          aria-keyshortcuts="U Control+Z Meta+Z"
          data-point={pointAt.button('undo')}
          disabled={!canUndo}
          onClick={onUndo}
        />
        <ActionBarButton
          icon="redo"
          label="Redo"
          keys="R"
          aria-keyshortcuts="R Shift+Control+Z Shift+Meta+Z"
          disabled={!canRedo}
          onClick={onRedo}
        />
      </ActionBarGroup>
      <ActionBarGroup>
        <ActionBarButton
          icon="hint"
          label="Hint"
          keys="H"
          data-point={pointAt.button('hint')}
          disabled={!canHint}
          onClick={onHint}
        />
      </ActionBarGroup>
      {tall && (
        <ActionBarGroup>
          <ActionBarButton
            icon="list"
            label="Statements"
            // How many there are, beside the icon: a phone never shows them
            // all, and a line that says so takes the room of a statement
            data-count={statementCount}
            aria-label={`Statements, ${statementCount} in all`}
            className="after:absolute after:top-[calc(50%-1.25rem)] after:left-[calc(50%+0.9rem)] after:text-[0.8em] after:leading-5 after:content-[attr(data-count)]"
            aria-keyshortcuts="S"
            disabled={statementCount === 0}
            onClick={onStatements}
          />
        </ActionBarGroup>
      )}
      <ActionBarGroup>
        <ActionBarMenu
          label="More"
          keys="Esc"
          aria-keyshortcuts="Escape"
          open={open}
          onOpenChange={onOpenChange}
        >
          <MenuSwitch checked={allNames} onCheckedChange={setShowNames}>
            Names on the board
          </MenuSwitch>
          <MenuSwitch
            checked={settings.sound || settings.music}
            onCheckedChange={toggle}
          >
            Sound
          </MenuSwitch>
          <MenuDivider />
          <MenuItem onClick={() => onAsk('rules')}>How to play</MenuItem>
          <MenuItem onClick={() => onAsk('options')}>Options</MenuItem>
          <MenuItem onClick={() => onAsk('restart')}>Restart incident</MenuItem>
          {canSkip && (
            <MenuItem onClick={() => onAsk('skip')}>Skip Day One</MenuItem>
          )}
          <MenuDivider />
          <MenuItem onClick={onLeave}>Leave</MenuItem>
        </ActionBarMenu>
      </ActionBarGroup>
    </ActionBar>
  );
};
