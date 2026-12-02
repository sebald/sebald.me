import { Pixels, usePixels } from '../../../providers/pixels';
import { Controls } from '../../controls/controls';
import { IconButton } from '../../icon-button/icon-button';

/**
 * An icon in the one place it lives: a `Controls` corner, drawn by the
 * `IconButton` from its `icon` and named by its `aria-label`, with the key
 */
export function BackInControls() {
  const { scale } = usePixels();
  return (
    <Pixels
      scale={scale}
      tall={false}
      className="relative h-[calc(var(--px)*20)] w-[calc(var(--px)*60)] max-w-full"
    >
      <Controls show="always">
        <IconButton
          slot="leave"
          icon="back"
          label="Back"
          aria-label="Back (Esc)"
        />
      </Controls>
    </Pixels>
  );
}
