import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { budgetFor, faults, readPage, unrendered } from './budget';

describe('readPage', () => {
  it('should count each script once, preloaded ones too', () => {
    const { scripts } = readPage(
      '<link rel="preload" as="script" href="/_next/a.js"/><script src="/_next/a.js" async=""></script><script src="/_next/b.js"></script>',
    );
    assert.deepEqual(scripts, ['/_next/a.js', '/_next/b.js']);
  });

  it('should leave out polyfills and inline scripts', () => {
    const { scripts } = readPage(
      '<script src="/old.js" noModule=""></script><script>push("/c.js")</script>',
    );
    assert.deepEqual(scripts, []);
  });

  it('should name scripts from outside the build', () => {
    const { scripts, foreign } = readPage(
      '<script src="https://example.com/x"></script><script src="/y.js"></script>',
    );
    assert.deepEqual(scripts, []);
    assert.deepEqual(foreign, ['https://example.com/x', '/y.js']);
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
  const page = {
    route: '/new-page',
    js: 0,
    css: 0,
    blocking: [],
    foreign: [],
    code: false,
  };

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
    const heavy = {
      ...page,
      js: 1e6,
      css: 1e6,
      blocking: ['/a.css'],
      foreign: ['/x.js'],
    };
    assert.equal(faults(heavy).length, 4);
  });
});

describe('unrendered', () => {
  it('should name pages without prerendered HTML, not route handlers', () => {
    const app = {
      '/page': '/',
      '/(content)/notes/[...slug]/page': '/notes/[...slug]',
      '/lab/page': '/lab',
      '/api/x/route': '/api/x',
    };
    const prerendered = {
      '/': { srcRoute: '/' },
      '/notes/a': { srcRoute: '/notes/[...slug]' },
    };
    assert.deepEqual(unrendered(app, prerendered), ['/lab']);
  });
});
