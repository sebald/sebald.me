export const Box = () => (
  <>
    <div className="w-[120px]" />
    <div className="h-12" />
    <div style={{ width: 120 }} />
    <div style={{ height: '40px' }} />
  </>
);

// expect: F-LENGTH-1 @ 3
// expect: F-LENGTH-1 @ 4
// expect: F-LENGTH-1 @ 5
// expect: F-LENGTH-1 @ 6
