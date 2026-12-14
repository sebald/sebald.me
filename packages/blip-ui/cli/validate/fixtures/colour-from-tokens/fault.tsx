export const Panel = () => (
  <div className="bg-red-500 p-window">
    <p className="text-white">Hi</p>
    <span className="border-[#ff0044]" />
    <span style={{ color: '#fff' }} />
    <span style={{ backgroundColor: 'rgb(0 0 0)' }} />
  </div>
);

// expect: F-COLOUR-1 @ 2
// expect: F-COLOUR-1 @ 3
// expect: F-COLOUR-1 @ 4
// expect: F-COLOUR-1 @ 5
// expect: F-COLOUR-1 @ 6
