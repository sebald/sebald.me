export const Sprite = () => (
  <>
    <div className="animate-[walk_1s_linear_infinite]" />
    <div style={{ animation: 'bob 2s ease-in-out infinite' }} />
  </>
);

// expect: F-MOTION-1 @ 3
// expect: F-MOTION-1 @ 4
