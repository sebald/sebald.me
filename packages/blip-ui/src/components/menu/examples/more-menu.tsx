import { useState } from 'react';

import { useKeys } from '../../../hooks/use-keys';
import {
  ActionBar,
  ActionBarButton,
  ActionBarGroup,
  ActionBarMenu,
} from '../../action-bar/action-bar';
import { Confirm } from '../../confirm/confirm';
import { MenuDivider, MenuItem, MenuSwitch } from '../menu';

/**
 * What a bar has no room for, behind its More button: two switches that
 * show their value and leave the menu open, and what leaves the screen
 * after a line, which asks first. The game's clock stands while it is open
 */
export function MoreMenu() {
  const [open, setOpen] = useState(false);
  const [names, setNames] = useState(true);
  const [sound, setSound] = useState(false);
  const [asking, setAsking] = useState(false);
  const [chosen, setChosen] = useState('nothing');
  useKeys({ o: () => setOpen(true) });

  return (
    <div className="absolute inset-0 flex flex-col justify-between not-tall:p-edge tall:pt-edge">
      <p className="text-(--bui-muted) tall:px-window">
        The clock {open ? 'stands' : 'runs'}, chosen: {chosen}
      </p>
      <ActionBar variant="framed" aria-label="Actions">
        <ActionBarGroup>
          <ActionBarButton icon="hint" label="Hint" keys="H" />
        </ActionBarGroup>
        <ActionBarGroup>
          <ActionBarMenu label="More" open={open} onOpenChange={setOpen}>
            <MenuSwitch checked={names} onCheckedChange={setNames}>
              Names on the board
            </MenuSwitch>
            <MenuSwitch checked={sound} onCheckedChange={setSound}>
              Sound
            </MenuSwitch>
            <MenuDivider />
            <MenuItem onClick={() => setChosen('How to play')}>
              How to play
            </MenuItem>
            <MenuItem onClick={() => setAsking(true)}>Leave</MenuItem>
          </ActionBarMenu>
        </ActionBarGroup>
      </ActionBar>
      {asking && (
        <Confirm
          title="Leave the incident?"
          confirm="Leave"
          onConfirm={() => {
            setAsking(false);
            setChosen('Leave');
          }}
          onCancel={() => setAsking(false)}
        >
          The board is kept as it is.
        </Confirm>
      )}
    </div>
  );
}
