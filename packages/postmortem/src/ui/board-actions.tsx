import {
  ActionBar,
  ActionBarButton,
  ActionBarGroup,
  ActionBarMenu,
  MenuDivider,
  MenuItem,
  MenuSwitch,
  canFullscreen,
  toggleFullscreen,
  useFullscreen,
  useSound,
} from '@sebald/blip-ui';

import { pointAt } from './floating-ghost';
import type { Asked } from './more';
import { setShowNames, useShowNames } from './switches';

interface BoardActionsProps {
  canUndo: boolean;
  canRedo: boolean;
  canHint: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUndo: () => void;
  onRedo: () => void;
  onHint: () => void;
  onAsk: (asked: Asked) => void;
  onLeave: () => void;
  canSkip: boolean;
}

export const BoardActions = ({
  canUndo,
  canRedo,
  canHint,
  open,
  onOpenChange,
  onUndo,
  onRedo,
  onHint,
  onAsk,
  onLeave,
  canSkip,
}: BoardActionsProps) => {
  const { settings, toggle } = useSound();
  const allNames = useShowNames();
  const full = useFullscreen();
  return (
    <ActionBar
      variant="framed"
      aria-label="Actions"
      // On a phone the room goes to the statements
      className="tall:border-t-0 tall:py-0 tall:[&_button]:gap-0"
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
          {canFullscreen() && (
            <MenuSwitch checked={full} onCheckedChange={toggleFullscreen}>
              Fullscreen
            </MenuSwitch>
          )}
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
