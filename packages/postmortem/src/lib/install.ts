export interface Device {
  userAgent: string;
  touchPoints: number;
}

export interface InstallHint {
  label: string;
  /** What to do, a paragraph each */
  steps: readonly string[];
}

const HOME_SCREEN = 'Add to home screen';
const DESKTOP = 'Install as an app';

/**
 * How to install the game in the browser at hand, in words: iPhones and
 * iPads have no way for a page to ask. Null where the browser cannot
 */
export const installHint = ({
  userAgent,
  touchPoints,
}: Device): InstallHint | null => {
  // An iPad says it is a Mac, and no Mac has a touchscreen
  if (
    /iPhone|iPad|iPod/.test(userAgent) ||
    (/Macintosh/.test(userAgent) && touchPoints > 1)
  )
    return {
      label: HOME_SCREEN,
      steps: [
        'Tap Share in your browser, then “Add to Home Screen”. Share may be behind the three dots.',
        // iOS gives an app on the home screen a storage of its own
        'The app starts with a save of its own. The one here stays here.',
      ],
    };
  if (/Android/.test(userAgent))
    return {
      label: HOME_SCREEN,
      steps: ['Open your browser’s menu, then tap “Add to Home screen”.'],
    };
  if (/Firefox/.test(userAgent)) return null;
  if (/Chrome/.test(userAgent))
    return {
      label: DESKTOP,
      steps: [
        'Click the install icon in the address bar, or look for “Install” in your browser’s menu.',
      ],
    };
  if (/Macintosh.*Safari/.test(userAgent))
    return {
      label: DESKTOP,
      steps: [
        'Choose “Add to Dock” in Safari’s File menu.',
        'The app starts with a save of its own. The one here stays here.',
      ],
    };
  return null;
};
