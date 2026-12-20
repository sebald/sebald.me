import { useState } from 'react';

import { useKeys } from '../../../hooks/use-keys';
import { ActionBar, ActionBarButton, ActionBarToggle } from '../action-bar';

/**
 * A puzzle board's own actions under it: Undo and Redo, disabled while
 * there is nothing to take back, Notes on or off, and a Hint. The game
 * binds the keys; each button shows its own on a keyboard
 */
export function BoardActions() {
  const [done, setDone] = useState(2);
  const [undone, setUndone] = useState(0);
  const [notes, setNotes] = useState(false);
  const [hints, setHints] = useState(0);
  const undo = () => {
    if (done === 0) return;
    setDone(done - 1);
    setUndone(undone + 1);
  };
  const redo = () => {
    if (undone === 0) return;
    setUndone(undone - 1);
    setDone(done + 1);
  };
  const hint = () => setHints(hints + 1);
  useKeys({ u: undo, r: redo, n: () => setNotes(!notes), h: hint });

  return (
    <div className="flex flex-col items-start gap-regular">
      <ActionBar aria-label="Actions">
        <ActionBarButton
          icon="undo"
          label="Undo"
          keys="U"
          disabled={done === 0}
          onClick={undo}
        />
        <ActionBarButton
          icon="redo"
          label="Redo"
          keys="R"
          disabled={undone === 0}
          onClick={redo}
        />
        <ActionBarToggle
          icon="notes"
          label="Notes"
          keys="N"
          pressed={notes}
          onPressedChange={setNotes}
        />
        <ActionBarButton icon="hint" label="Hint" keys="H" onClick={hint} />
      </ActionBar>
      <p className="text-(--bui-dim)">
        {done} moves, notes {notes ? 'on' : 'off'}, {hints} hints
      </p>
    </div>
  );
}
