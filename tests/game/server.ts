/**
 * The flows run against a production build in CI and the Playwright
 * image (no dev overlay in a screenshot), against the dev server anywhere
 * else
 */
export const BUILT = !!process.env.CI || process.platform === 'linux';
