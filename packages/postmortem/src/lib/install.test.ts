import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { inAppBrowser, installAsk, installHint } from './install';

const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)';
const SAFARI = 'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2';
const CHROME = 'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0';

const says = (userAgent: string, touchPoints = 0) =>
  installHint({ userAgent, touchPoints })?.steps.join(' ') ?? null;

describe('how to install the game', () => {
  it('names Share on an iPhone and an iPad, which says it is a Mac', () => {
    const phone = says(
      `Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) ${SAFARI} Mobile/15E148 Safari/604.1`,
      5,
    );
    assert.match(phone!, /Share.*Add to Home Screen.*save of its own/);
    assert.equal(says(`${MAC} ${SAFARI} Safari/605.1.15`, 5), phone);
  });

  it('names the menu on Android', () => {
    assert.match(
      says(
        `Mozilla/5.0 (Linux; Android 15) ${CHROME} Mobile Safari/537.36`,
        5,
      )!,
      /menu.*Add to Home screen/,
    );
  });

  it('tells Chrome from Safari on a Mac', () => {
    assert.match(says(`${MAC} ${CHROME} Safari/537.36`)!, /address bar/);
    assert.match(says(`${MAC} ${SAFARI} Safari/605.1.15`)!, /Add to Dock/);
  });

  it('says nothing in a browser that cannot', () => {
    assert.equal(
      says(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:145.0) Gecko/20100101 Firefox/145.0',
      ),
      null,
    );
  });
});

const ask = (userAgent: string, prompts: boolean, touchPoints = 0) =>
  installAsk(installHint({ userAgent, touchPoints })!, prompts);

const ANDROID = `Mozilla/5.0 (Linux; Android 15) ${CHROME} Mobile Safari/537.36`;
const IPHONE = `Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) ${SAFARI} Mobile/15E148 Safari/604.1`;

describe('asking whether to install the game', () => {
  it('names what the yes does where the browser can be asked', () => {
    assert.equal(ask(ANDROID, true).yes, 'Add to home screen');
    assert.equal(
      ask(`${MAC} ${CHROME} Safari/537.36`, true).yes,
      'Install as an app',
    );
  });

  it('offers the steps where it cannot', () => {
    assert.equal(ask(ANDROID, false).yes, 'Show me how');
    assert.equal(ask(IPHONE, false, 5).yes, 'Show me how');
  });

  it('says it in these words', () => {
    assert.deepEqual(ask(ANDROID, true), {
      title: 'Play Postmortem as an app?',
      text: 'Add it to your home screen, and it opens like any other app. You can also do this later in Options.',
      yes: 'Add to home screen',
      no: 'Not now',
    });
    assert.equal(
      ask(`${MAC} ${CHROME} Safari/537.36`, true).text,
      'Install it, and it opens in a window of its own, like any other app. You can also do this later in Options.',
    );
    assert.equal(
      ask(IPHONE, false, 5).text,
      'Add it to your home screen, and it opens like any other app. The app starts from the beginning. What you played here stays here, but you can skip Day One there. You can also do this later in Options.',
    );
  });

  it('warns of the save of its own only where the app has one', () => {
    assert.match(
      ask(`${MAC} ${SAFARI} Safari/605.1.15`, false).text,
      /stays here/,
    );
    assert.doesNotMatch(ask(ANDROID, false).text, /stays here/);
  });
});

const WEBKIT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const WEBVIEW =
  'Mozilla/5.0 (Linux; Android 15; Pixel 8 Build/AP4A.250105.002; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.135 Mobile Safari/537.36';

describe('a browser inside another app', () => {
  it('is known on an iPhone and on Android', () => {
    for (const userAgent of [
      `${WEBKIT} Mobile/15E148 [LinkedInApp]/9.30.1600`,
      `${WEBKIT} Mobile/22C152 Instagram 365.0.0.0.89 (iPhone16,2; iOS 18_2; en_US; en; scale=3.00)`,
      `${WEBKIT} Mobile/15E148 [FBAN/FBIOS;FBAV/495.0.0.45.109;FBBV/668000000;FBDV/iPhone16,2]`,
      WEBVIEW,
      // Some leave out `wv` and name only themselves
      'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/495.0.0.45.109;]',
    ])
      assert.equal(inAppBrowser(userAgent), true, userAgent);
  });

  it('is not a browser of its own', () => {
    for (const userAgent of [
      IPHONE,
      `${WEBKIT} CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1`,
      ANDROID,
      'Mozilla/5.0 (Android 15; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0',
      `${MAC} ${CHROME} Safari/537.36`,
    ])
      assert.equal(inAppBrowser(userAgent), false, userAgent);
  });
});
