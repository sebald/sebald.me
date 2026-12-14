export const Status = ({ text }: { text: string }) => (
  <>
    <p aria-live="polite">{text}</p>
    <div role="alert">{text}</div>
  </>
);

// expect: A-HOOKS-1 @ 3
// expect: A-HOOKS-1 @ 4
