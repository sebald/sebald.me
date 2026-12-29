import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { installAsk, installHint } from './install';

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

  it('warns of the save of its own only where the app has one', () => {
    assert.match(ask(IPHONE, false, 5).text, /does not come along/);
    assert.match(
      ask(`${MAC} ${SAFARI} Safari/605.1.15`, false).text,
      /does not come along/,
    );
    assert.doesNotMatch(ask(ANDROID, false).text, /come along/);
  });

  it('says where to find it later', () => {
    for (const prompts of [true, false])
      assert.match(ask(ANDROID, prompts).text, /later in Options/);
  });
});
