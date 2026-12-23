'use client';

import { Slider } from '@base-ui/react/slider';

import { formatDuration } from '@/lib/string.utils';
import { cva } from '@/lib/styles.utils';

const styles = {
  slider: cva({
    base: ['flex-1'],
  }),
  control: cva({
    base: ['flex h-5 w-full touch-none items-center select-none'],
  }),
  track: cva({
    base: ['h-1 w-full rounded-full bg-mist-500/40'],
  }),
  indicator: cva({
    base: ['rounded-full bg-mist-100'],
  }),
  thumb: cva({
    base: [
      'size-3 rounded-full bg-mist-50',
      'outline-none has-[:focus-visible]:ui-focus',
    ],
  }),
};

export interface NarrationSliderProps {
  time: number;
  duration: number;
  /** Seconds a large step (Page Up, Page Down) skips */
  step: number;
  onSeek: (seconds: number) => void;
}

const NarrationSlider = ({
  time,
  duration,
  step,
  onSeek,
}: NarrationSliderProps) => (
  <Slider.Root
    className={styles.slider()}
    value={time}
    min={0}
    max={duration || 1}
    step={1}
    largeStep={step}
    onValueChange={value => onSeek(value)}
    disabled={!duration}
  >
    <Slider.Control className={styles.control()}>
      <Slider.Track className={styles.track()}>
        <Slider.Indicator className={styles.indicator()} />
        <Slider.Thumb
          className={styles.thumb()}
          getAriaLabel={() => 'Position'}
          getAriaValueText={(_, value) =>
            `${formatDuration(value)} of ${formatDuration(duration)}`
          }
        />
      </Slider.Track>
    </Slider.Control>
  </Slider.Root>
);

export default NarrationSlider;
