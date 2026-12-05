export const Fade = () => (
  <>
    <div className="transition duration-150 ease-bui-out" />
    <div className="hover:transition-all duration-150 ease-bui-out" />
    <div style={{ transition: 'all 150ms var(--ease-bui-out)' }} />
  </>
);

// expect: F-MOTION-2 @ 3
// expect: F-MOTION-2 @ 4
// expect: F-MOTION-2 @ 5
