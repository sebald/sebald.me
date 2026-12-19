import type { Page } from '@playwright/test';

export const story = (id: string, scale: number, layout: string) =>
  `/iframe.html?id=${id}&viewMode=story&globals=scale:${scale};layout:${layout}`;

export const SHOTS = [
  {
    name: '3x',
    scale: 3,
    layout: 'wide',
    viewport: { width: 960, height: 600 },
  },
  {
    name: 'tall',
    scale: 402 / 320,
    layout: 'tall',
    viewport: { width: 402, height: 714 },
  },
];

export const escapes = (
  page: Page,
  rootSelector = '#storybook-root',
  limit = 3,
) =>
  page.evaluate(
    ([selector, max]) => {
      const root = document.querySelector(selector);
      if (!root) return [];
      const box = root.getBoundingClientRect();
      const overhang = (inner: DOMRect, outer: DOMRect) =>
        Math.max(
          outer.left - inner.left,
          outer.top - inner.top,
          inner.right - outer.right,
          inner.bottom - outer.bottom,
        );
      const label = (el: Element, length: number) =>
        `${el.tagName.toLowerCase()}.${String(el.getAttribute('class') ?? '').slice(0, length)}`;
      const cutBy = (rect: DOMRect, from: Element | null) => {
        for (let up = from; up && up !== root; up = up.parentElement) {
          const { overflowX, overflowY } = getComputedStyle(up);
          if ([overflowX, overflowY].some(o => o === 'auto' || o === 'scroll'))
            return;
          if (![overflowX, overflowY].some(o => o === 'hidden' || o === 'clip'))
            continue;
          const clip = up.getBoundingClientRect();
          if (clip.width <= 1 || clip.height <= 1) return;
          const by = overhang(rect, clip);
          // Sub-pixel rounding at fractional scales is not a fault
          if (by > 1) return `cut by ${label(up, 40)} by ${Math.round(by)}px`;
        }
      };
      const found: string[] = [];
      let cut: Element | undefined;
      for (const el of root.querySelectorAll('*')) {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        const style = getComputedStyle(el);
        if (style.visibility === 'hidden') continue;
        // For a screen reader only, clipped to nothing where it stands:
        // Base UI's hidden parts (a `Readout`'s meter) sit fixed at the
        // page's corner, outside a stage that doesn't start there. The
        // forms `sr-only` and Base UI write; `clip` counts only positioned
        if (
          style.clipPath === 'inset(50%)' ||
          (style.position !== 'static' && /^rect\(0px,? 0px/.test(style.clip))
        )
          continue;
        // A modal dialog's backdrop from Base UI: fixed over the whole
        // viewport to catch a tap outside, and it draws nothing
        if (el.matches('[data-base-ui-inert]')) continue;
        if (el.hasAttribute('data-slot') && !cut?.contains(el)) {
          const fault = cutBy(rect, el.parentElement);
          if (fault) {
            cut = el;
            found.push(`${el.getAttribute('data-slot')} ${fault}`);
          }
        }
        let { left, top, right, bottom } = rect;
        for (
          let up = el.parentElement;
          up && up !== root;
          up = up.parentElement
        ) {
          if (getComputedStyle(up).overflow === 'visible') continue;
          const clip = up.getBoundingClientRect();
          left = Math.max(left, clip.left);
          top = Math.max(top, clip.top);
          right = Math.min(right, clip.right);
          bottom = Math.min(bottom, clip.bottom);
        }
        if (right <= left || bottom <= top) continue;
        const by = overhang(
          new DOMRect(left, top, right - left, bottom - top),
          box,
        );
        if (by > 1) found.push(`${label(el, 60)} by ${Math.round(by)}px`);
        if (found.length >= max) break;
      }
      for (const node of [...root.querySelectorAll('*')].flatMap(el => [
        ...el.childNodes,
      ])) {
        if (found.length >= max) break;
        if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim())
          continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const text = range.getBoundingClientRect();
        if (!text.width || !text.height) continue;
        const fault = cutBy(text, node.parentElement);
        if (fault)
          found.push(`"${node.textContent.trim().slice(0, 30)}" ${fault}`);
      }
      return found;
    },
    [rootSelector, limit] as const,
  );

export const cursorRoom = (
  page: Page,
  rootSelector = '#storybook-root',
  limit = 3,
) =>
  page.evaluate(
    ([selector, max]) => {
      const root = document.querySelector(selector);
      if (!root) return [];
      const shown = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && el.checkVisibility();
      };
      const cursors = [...root.querySelectorAll('[data-slot="cursor"]')].filter(
        c => c.parentElement && shown(c.parentElement),
      );
      const target = (cursor: Element) => {
        const host = cursor.parentElement!;
        const t = host.matches('[data-cursor-target]')
          ? host
          : host.querySelector('[data-cursor-target]');
        if (t) return t.getBoundingClientRect();
        const r = host.getBoundingClientRect();
        const s = getComputedStyle(host);
        const left = r.left + parseFloat(s.paddingLeft);
        const right = r.right - parseFloat(s.paddingRight);
        return new DOMRect(left, r.top, right - left, r.height);
      };
      const name = (cursor: Element) => {
        const host = cursor.closest('button') ?? cursor.parentElement!;
        return (host.getAttribute('aria-label') ?? host.textContent ?? '')
          .trim()
          .slice(0, 24);
      };
      const found: string[] = [];
      for (const cursor of cursors) {
        if (found.length >= max) break;
        const c = cursor.getBoundingClientRect();
        if (!c.width) continue;
        const px = c.width / 3;
        const own = target(cursor);
        const gap = (own.left - c.right) / px;
        if (gap < 2.5 || gap > 3.5) {
          found.push(
            `cursor of "${name(cursor)}": ${gap.toFixed(1)} px from what it points at, not 3`,
          );
          continue;
        }
        let near = Infinity;
        let what = '';
        const consider = (o: DOMRect, label: string) => {
          if (!o.width || !o.height) return;
          if (o.bottom <= c.top || o.top >= c.bottom) return;
          if (o.right > c.left + 0.5) return;
          if (c.left - o.right < near) {
            near = c.left - o.right;
            what = label;
          }
        };
        const layer =
          cursor.closest('[role="dialog"], [role="alertdialog"]') ?? root;
        for (const other of cursors)
          if (other !== cursor && layer.contains(other))
            consider(target(other), `"${name(other)}"`);
        const control =
          cursor.closest('button, [role="option"], li') ??
          cursor.parentElement!;
        const walker = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (!node.textContent?.trim() || control.contains(node)) continue;
          const el = node.parentElement;
          if (
            !el ||
            !el.checkVisibility({
              opacityProperty: true,
              visibilityProperty: true,
            })
          )
            continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const r of range.getClientRects())
            consider(r, `"${node.textContent.trim().slice(0, 20)}"`);
        }
        for (const el of layer.querySelectorAll(
          'input, textarea, select, svg, img, canvas',
        )) {
          if (control.contains(el) || el.closest('[data-slot="cursor"]'))
            continue;
          if (
            !el.checkVisibility({
              opacityProperty: true,
              visibilityProperty: true,
            })
          )
            continue;
          consider(el.getBoundingClientRect(), el.tagName.toLowerCase());
        }
        if (near / px < 2 * gap - 0.5) {
          found.push(
            `cursor of "${name(cursor)}": ${(near / px).toFixed(1)} px from ${what}, under twice its ${gap.toFixed(1)}`,
          );
          continue;
        }
        for (
          let up = cursor.parentElement;
          up && up !== root;
          up = up.parentElement
        ) {
          const { overflowX } = getComputedStyle(up);
          if (
            !up.matches('[data-slot="window-body"]') &&
            overflowX !== 'hidden' &&
            overflowX !== 'clip'
          )
            continue;
          const edge = (c.left - up.getBoundingClientRect().left) / px;
          if (edge < gap - 0.5)
            found.push(
              `cursor of "${name(cursor)}": ${edge.toFixed(1)} px from the edge of its frame, under its ${gap.toFixed(1)}`,
            );
          break;
        }
      }
      return found;
    },
    [rootSelector, limit] as const,
  );

export const windowsInWindows = (
  page: Page,
  rootSelector = '#storybook-root',
) =>
  page.evaluate(
    selector =>
      [
        ...(document
          .querySelector(selector)
          ?.querySelectorAll('[data-slot="window"] [data-slot="window"]') ??
          []),
      ].map(
        inner =>
          `a window in a window: "${(inner.textContent ?? '').trim().slice(0, 30)}"`,
      ),
    rootSelector,
  );
