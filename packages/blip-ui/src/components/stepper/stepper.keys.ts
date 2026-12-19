export const isToggle = (values: readonly string[]) =>
  values.length === 2 && values[0] === 'Off' && values[1] === 'On';

export const stepTo = (
  key: string,
  at: number,
  count: number,
  range = false,
) => {
  if (count < 2) return null;
  switch (key) {
    case 'ArrowLeft':
      return range ? Math.max(0, at - 1) : (at - 1 + count) % count;
    case 'ArrowRight':
    case 'Enter':
    case ' ':
      return range ? Math.min(count - 1, at + 1) : (at + 1) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
};
