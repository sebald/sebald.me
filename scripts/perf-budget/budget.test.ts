import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { budgetFor, faults, readPage } from './budget';

describe('readPage', () => {
  it('should count each script once, preloaded ones too', () => {
    const { scripts } = readPage(
      '<link rel="preload" as="script" href="/a.js"/><script src="/a.js" async=""></script><script src="/b.js"></script>',
    );
    assert.deepEqual(scripts, ['/a.js', '/b.js']);
  });

  it('should leave out polyfills and inline scripts', () => {
    const { scripts } = readPage(
      '<script src="/old.js" noModule=""></script><script>push("/c.js")</script>',
    );
    assert.deepEqual(scripts, []);
  });

  it('should tell inlined styles from blocking ones', () => {
    const { styles, blocking } = readPage(
      '<style data-href="x">a{}</style><link rel="stylesheet" href="/a.css"/>',
    );
    assert.deepEqual(styles, ['a{}']);
    assert.deepEqual(blocking, ['/a.css']);
  });
});

describe('faults', () => {
  const page = { route: '/new-page', js: 0, css: 0, blocking: [], code: false };

  it('should pass a page within its budget', () => {
    assert.deepEqual(faults(page), []);
  });

  it('should hold a page without an entry to the default', () => {
    assert.ok(budgetFor('/new-page').js < budgetFor('/notes/x').js);
    assert.equal(faults({ ...page, js: budgetFor('/notes/x').js }).length, 1);
  });

  it('should leave room for a code block only where there is one', () => {
    const js = budgetFor(page.route).js + 1;
    assert.equal(faults({ ...page, js }).length, 1);
    assert.equal(faults({ ...page, js, code: true }).length, 0);
  });

  it('should name every fault', () => {
    const heavy = { ...page, js: 1e6, css: 1e6, blocking: ['/a.css'] };
    assert.equal(faults(heavy).length, 3);
  });
});
