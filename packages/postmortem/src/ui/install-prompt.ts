/** Chrome's offer to install the page, which TypeScript's DOM does not have */
interface InstallPrompt extends Event {
  prompt: () => Promise<unknown>;
}

let held: InstallPrompt | null = null;

const hold = (event: Event) => {
  // Else Chrome on Android shows a banner of its own over the game, when it likes
  event.preventDefault();
  held = event as InstallPrompt;
};

/**
 * The offer comes once, often while the title loads, so this listens from the
 * first load on: it stays small and imports nothing
 */
export const holdInstallPrompt = () => {
  if (typeof window !== 'undefined')
    window.addEventListener('beforeinstallprompt', hold);
};

export const canPromptInstall = () => held !== null;

/**
 * The browser's own question, if it offered one. Only in a press, and an
 * offer can be used once. False where there is none
 */
export const promptInstall = () => {
  const offer = held;
  if (!offer) return false;
  held = null;
  // Refused or failed, the player just carries on
  offer.prompt().catch(() => {});
  return true;
};
