export const Box = () => (
  <>
    <div className="p-[calc(var(--px)*4)]" />
    <div style={{ gap: 'calc(var(--px) * 2)' }} />
  </>
);

// expect: F-LENGTH-3 @ 3
// expect: F-LENGTH-3 @ 4
