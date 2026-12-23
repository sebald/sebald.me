import { useState } from 'react';

import { useKeys } from '../../../hooks/use-keys';
import { MenuItem } from '../../menu/menu';
import {
  ActionBar,
  ActionBarButton,
  ActionBarGroup,
  ActionBarMenu,
} from '../action-bar';

/**
 * A puzzle's tools on a panel with no main step, as the last move ends it:
 * each shows its key, the menu too, which the game opens with Escape
 */
export function ToolsAlone() {
  const [moves, setMoves] = useState(2);
  const [undone, setUndone] = useState(0);
  const [hints, setHints] = useState(0);
  const [more, setMore] = useState(false);
  const undo = () => {
    if (moves === 0) return;
    setMoves(moves - 1);
    setUndone(undone + 1);
  };
  const redo = () => {
    if (undone === 0) return;
    setMoves(moves + 1);
    setUndone(undone - 1);
  };
  const hint = () => setHints(hints + 1);
  useKeys({ u: undo, r: redo, h: hint, Escape: () => setMore(true) });

  return (
    <div className="absolute inset-0 flex flex-col justify-between not-tall:p-edge tall:pt-edge">
      <p className="text-(--bui-muted) tall:px-window">
        {moves} moves, {hints} hints
      </p>
      <ActionBar variant="framed" aria-label="Actions">
        <ActionBarGroup>
          <ActionBarButton
            icon="undo"
            label="Undo"
            keys="U"
            disabled={moves === 0}
            onClick={undo}
          />
          <ActionBarButton
            icon="redo"
            label="Redo"
            keys="R"
            disabled={undone === 0}
            onClick={redo}
          />
        </ActionBarGroup>
        <ActionBarGroup>
          <ActionBarButton icon="hint" label="Hint" keys="H" onClick={hint} />
        </ActionBarGroup>
        <ActionBarGroup>
          <ActionBarMenu
            label="More"
            keys="Esc"
            aria-keyshortcuts="Escape"
            open={more}
            onOpenChange={setMore}
          >
            <MenuItem>How to play</MenuItem>
            <MenuItem>Leave</MenuItem>
          </ActionBarMenu>
        </ActionBarGroup>
      </ActionBar>
    </div>
  );
}
