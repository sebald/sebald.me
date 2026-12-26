export const Note = () => (
  <>
    <p className="text-[0.85em]">Small</p>
    <p className="text-[2em]">Big</p>
    <p style={{ fontSize: '0.75em' }}>Tiny</p>
    <p className="text-[length:min(1em,var(--bui-reading))]">To read</p>
    <p style={{ fontSize: 'min(1em, var(--bui-reading))' }}>To read</p>
  </>
);
