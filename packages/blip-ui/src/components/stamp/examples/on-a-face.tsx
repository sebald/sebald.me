import { Stamp } from '../stamp';

/** On a portrait, over its lower edge so the face stays free */
export function OnAFace() {
  return (
    <div className="relative size-[calc(var(--px)*60)] bg-(--bui-paper)">
      <Stamp
        word="DONE"
        size="large"
        className="absolute bottom-[calc(var(--px)*-4)] left-[calc(var(--px)*14)]"
      />
    </div>
  );
}
