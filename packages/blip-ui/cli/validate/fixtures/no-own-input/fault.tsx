export const Options = ({ name, setName }: { name: string; setName: (name: string) => void }) => (
  <form>
    <input value={name} onChange={e => setName(e.target.value)} />
    <input type="search" />
    <input type="range" min={0} max={10} />
    <input type="checkbox" />
  </form>
);

// expect: C-TEXT-FIELD-4 @ 3
// expect: C-TEXT-FIELD-4 @ 4
// expect: C-TEXT-FIELD-4 @ 5
// expect: C-TEXT-FIELD-4 @ 6
