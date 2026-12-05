export const Sprite = () => (
  <>
    <div className="animate-[walk_1s_steps(4)_infinite] motion-reduce:animate-none" />
    <div style={{ animation: 'bob 1s steps(2, jump-none) infinite' }} />
    <div style={{ animation: 'none' }} />
  </>
);
