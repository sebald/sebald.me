export const Tile = ({ off }: { off: boolean }) => (
  <>
    <div className={off ? 'opacity-50' : ''} />
    <div style={{ opacity: 0.4 }} />
  </>
);

// expect: F-DISABLED-1 @ 3
// expect: F-DISABLED-1 @ 4
