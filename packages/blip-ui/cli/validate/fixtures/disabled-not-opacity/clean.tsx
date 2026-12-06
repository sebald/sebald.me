export const Tile = ({ off, shown }: { off: boolean; shown: boolean }) => (
  <>
    <div className={off ? 'bui-disabled' : ''} />
    <div className={shown ? 'opacity-100' : 'opacity-0'} />
    <div style={{ opacity: 1 }} />
  </>
);
