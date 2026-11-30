import { type Ref, type RefCallback, useCallback } from 'react';

/**
 * One ref for an element that a part and its caller both hold, the same
 * callback while the refs are, so React attaches it once. Give it stable
 * refs (`useRef`): an inline callback ref is new each render and is
 * attached again each time
 */
export const useMergedRef = <T>(...refs: (Ref<T> | undefined)[]) =>
  useCallback<RefCallback<T>>(
    element => {
      for (const ref of refs) {
        if (typeof ref === 'function') ref(element);
        else if (ref) ref.current = element;
      }
    },
    // The refs themselves are the dependencies
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    refs,
  );
