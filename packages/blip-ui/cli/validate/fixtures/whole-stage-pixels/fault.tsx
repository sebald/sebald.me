export const Box = () => (
  <>
    <div className="w-[calc(var(--bui-px)*2.5)]" />
    <div style={{ height: 'calc(var(--px) * 4 + 1px)' }} />
  </>
);

// expect: F-LENGTH-2 @ 3
// expect: F-LENGTH-2 @ 4
