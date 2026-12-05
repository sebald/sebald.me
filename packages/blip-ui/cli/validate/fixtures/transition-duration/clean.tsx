export const Fade = () => (
  <>
    <div className="transition-opacity duration-300 ease-bui-out" />
    <div className="transition-[translate] duration-[200ms] ease-bui-in-out" />
    <div style={{ transition: 'opacity 150ms var(--ease-bui-out)' }} />
  </>
);
