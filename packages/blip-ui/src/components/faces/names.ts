import {
  createContext,
  type CSSProperties,
  useCallback,
  useState,
} from 'react';

/** How much room a name of the row needs: letters without a plate, or those of a `Nameplate`, their width in `em`, and its second line's in its own */
export type NameRoom = { letters: number } | { plate: number; info?: number };

/** Tells the row about a name; what it returns takes that back */
export const NameContext = createContext<
  ((room: NameRoom) => () => void) | null
>(null);

/** The longest name and the widest plate of the row, which give them all their size */
export const useLongest = () => {
  const [names, setNames] = useState<readonly NameRoom[]>([]);
  const report = useCallback((room: NameRoom) => {
    const name = { ...room };
    setNames(all => [...all, name]);
    return () => setNames(all => all.filter(one => one !== name));
  }, []);
  const letters = names.flatMap(name =>
    'letters' in name ? name.letters : [],
  );
  const plates = names.flatMap(name => ('plate' in name ? name.plate : []));
  const infos = names.flatMap(name =>
    'plate' in name && name.info ? name.info : [],
  );
  const style = {
    '--longest': letters.length ? Math.max(...letters) : undefined,
    '--widest': plates.length ? Math.max(...plates) : undefined,
    '--widest-info': infos.length ? Math.max(...infos) : undefined,
  } as CSSProperties;
  return { report, style };
};
