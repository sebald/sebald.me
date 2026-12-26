export const Note = () => (
  <>
    <p className="text-lg">Big</p>
    <p className="text-[0.9em]">Odd</p>
    <p style={{ fontSize: '1.2em' }}>Odd</p>
    <p className="text-[length:min(0.95em,var(--bui-reading))]">Odd</p>
  </>
);

// expect: F-TEXT-1 @ 3
// expect: F-TEXT-1 @ 4
// expect: F-TEXT-1 @ 5
// expect: F-TEXT-1 @ 6
