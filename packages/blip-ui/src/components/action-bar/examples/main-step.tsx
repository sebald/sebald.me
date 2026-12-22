import { useState } from 'react';

import { useKeys } from '../../../hooks/use-keys';
import { MenuDivider, MenuItem, MenuSwitch } from '../../menu/menu';
import {
  ActionBar,
  ActionBarButton,
  ActionBarGroup,
  ActionBarMenu,
  ActionBarPrimary,
  ActionBarToggle,
} from '../action-bar';

const ALL = 6;

/**
 * A puzzle's tools and its one main step on a panel: the step says what is
 * still missing until it can be taken, in the same place and size, and
 * what the bar has no room for is in a menu
 */
export function MainStep() {
  const [placed, setPlaced] = useState(3);
  const [undone, setUndone] = useState(0);
  const [notes, setNotes] = useState(false);
  const [names, setNames] = useState(false);
  const [sound, setSound] = useState(false);
  const [said, setSaid] = useState('');
  const [filed, setFiled] = useState(false);
  const undo = () => {
    if (placed === 0) return;
    setPlaced(placed - 1);
    setUndone(undone + 1);
  };
  const redo = () => {
    if (undone === 0) return;
    setPlaced(placed + 1);
    setUndone(undone - 1);
  };
  const hint = () => setPlaced(Math.min(ALL, placed + 1));
  const file = () => {
    if (placed < ALL) return;
    setFiled(true);
    setSaid('Filed');
  };
  useKeys({ u: undo, r: redo, n: () => setNotes(!notes), h: hint, f: file });

  return (
    <div className="absolute inset-0 flex flex-col justify-between not-tall:p-edge tall:pt-edge">
      <p className="text-(--bui-muted) tall:px-window">
        {placed} placed{said && `. ${said}`}
      </p>
      <ActionBar variant="framed" aria-label="Actions">
        <ActionBarGroup>
          <ActionBarButton
            icon="undo"
            label="Undo"
            keys="U"
            disabled={placed === 0}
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
          <ActionBarToggle
            icon="notes"
            label="Notes"
            keys="N"
            pressed={notes}
            onPressedChange={setNotes}
          />
          <ActionBarButton icon="hint" label="Hint" keys="H" onClick={hint} />
        </ActionBarGroup>
        <ActionBarGroup>
          <ActionBarMenu label="More">
            <MenuSwitch checked={names} onCheckedChange={setNames}>
              Names on the board
            </MenuSwitch>
            <MenuSwitch checked={sound} onCheckedChange={setSound}>
              Sound
            </MenuSwitch>
            <MenuDivider />
            <MenuItem onClick={() => setSaid('How to play')}>
              How to play
            </MenuItem>
            <MenuItem onClick={() => setSaid('Left')}>Leave</MenuItem>
          </ActionBarMenu>
        </ActionBarGroup>
        <ActionBarPrimary
          label={filed ? 'It was the Intern' : 'File postmortem'}
          reason={`${placed} of ${ALL} placed`}
          disabled={placed < ALL}
          keys="F"
          onClick={file}
        />
      </ActionBar>
    </div>
  );
}
