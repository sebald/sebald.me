export const Fade = () => (
  <>
    <div className="transition-opacity duration-500 ease-bui-out" />
    <div className="transition-[translate] ease-bui-out" />
    <div style={{ transition: 'opacity 0.5s var(--ease-bui-out)' }} />
  </>
);

// expect: F-MOTION-4 @ 3
// expect: F-MOTION-4 @ 4
// expect: F-MOTION-4 @ 5
