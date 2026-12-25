import { Controls } from '../../controls/controls';
import { IconButton } from '../../icon-button/icon-button';

/**
 * An icon in the one place it lives: a `Controls` corner, drawn by the
 * `IconButton` from its `icon` and named by its `aria-label`, with the key
 */
export function PauseInControls() {
  return (
    <Controls show="always">
      <IconButton
        slot="leave"
        icon="pause"
        label="Pause"
        aria-label="Pause (Esc)"
      />
    </Controls>
  );
}
