export const Fade = () => (
  <>
    <div className="transition-opacity duration-150 ease-bui-out" />
    <div className="transition-none" />
    <div style={{ transition: 'opacity 150ms var(--ease-bui-out)' }} />
  </>
);
