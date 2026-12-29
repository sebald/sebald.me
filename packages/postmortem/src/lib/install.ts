export interface Device {
  userAgent: string;
  touchPoints: number;
}

export interface InstallHint {
  label: string;
  /** What to do, a paragraph each */
  steps: readonly string[];
  /** The installed app gets a save of its own: progress in the browser stays behind */
  ownSave?: true;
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
      ownSave: true,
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
      ownSave: true,
    };
  return null;
};

export interface InstallAsk {
  title: string;
  text: string;
  yes: string;
  no: string;
}

/**
 * The question after Day One. `prompts`: the browser can be asked to install,
 * so the yes does it; else it only leads to the steps and says so
 */
export const installAsk = (
  { label, ownSave }: InstallHint,
  prompts: boolean,
): InstallAsk => ({
  title: 'Play Postmortem as an app?',
  text: [
    label === HOME_SCREEN
      ? 'Add it to your home screen, and it opens like any other app.'
      : 'Install it, and it opens in a window of its own, like any other app.',
    ownSave &&
      'The app starts from the beginning. What you played here stays here, but you can skip Day One there.',
    'You can also do this later in Options.',
  ]
    .filter(Boolean)
    .join(' '),
  yes: prompts ? label : 'Show me how',
  no: 'Not now',
});

/**
 * A browser inside another app, which cannot add to the home screen. Android's
 * web views say `wv` (developer.chrome.com/docs/multidevice/user-agent), the
 * rest name their app: `FBAN` and `FBAV` are Facebook's and Messenger's
 */
export const inAppBrowser = (userAgent: string): boolean =>
  /; wv\)|FBAN|FBAV|Instagram|LinkedInApp/.test(userAgent);
