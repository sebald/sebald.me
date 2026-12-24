import { Controls } from '../../controls/controls';
import { IconButton } from '../../icon-button/icon-button';

/**
 * An icon in the one place it lives: a `Controls` corner, drawn by the
 * `IconButton` from its `icon` and named by its `aria-label`, with the key
 */
export function BackInControls() {
  return (
    <Controls show="always">
      <IconButton
        slot="leave"
        icon="back"
        label="Back to village"
        aria-label="Back to village (Esc)"
      />
    </Controls>
  );
}
