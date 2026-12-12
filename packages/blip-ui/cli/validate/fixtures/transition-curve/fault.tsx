export const Fade = () => (
  <>
    <div className="transition-opacity duration-150 ease-in" />
    <div style={{ transition: 'opacity 150ms ease' }} />
  </>
);

// expect: F-MOTION-3 @ 3
// expect: F-MOTION-3 @ 4
