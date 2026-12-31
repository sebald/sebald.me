export const canShareImage = (): boolean => {
  if (typeof navigator === 'undefined' || !navigator.canShare) return false;
  try {
    return navigator.canShare({
      files: [new File([''], 'pushback.png', { type: 'image/png' })],
    });
  } catch {
    return false;
  }
};
