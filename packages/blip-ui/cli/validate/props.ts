/**
 * What a Blip component takes, from the manifest: its own props and, when
 * it passes the rest to a native element, that element's attributes.
 */
import type { ManifestExport } from '../build/manifest.ts';

/** Every element takes these, whatever its props say */
const ALWAYS = new Set(['children', 'key', 'ref']);

/** The attributes a native (HTML or SVG) element takes, besides `aria-*`, `data-*` and `on*` */
const HTML = new Set(
  (
    'id className style title role tabIndex hidden lang dir slot translate draggable ' +
    'contentEditable spellCheck autoFocus accessKey inert popover nonce ' +
    'suppressHydrationWarning suppressContentEditableWarning ' +
    'type name value defaultValue disabled form formAction formMethod formNoValidate ' +
    'placeholder autoComplete required readOnly min max step pattern checked ' +
    'defaultChecked list multiple inputMode enterKeyHint size maxLength minLength ' +
    'htmlFor href target rel download src alt width height loading decoding ' +
    'fill stroke viewBox transform opacity'
  ).split(' '),
);

export type Accepts = (prop: string) => boolean;

/**
 * Whether a component takes a prop, or `undefined` when the manifest can't
 * say (its rest goes to another component, a Base UI part)
 */
export const acceptsOf = (entry: ManifestExport): Accepts | undefined => {
  if (!entry.props) return undefined;
  const own = new Set(entry.props.map(p => p.name));
  const html = entry.htmlProps;
  if (!html) return prop => ALWAYS.has(prop) || own.has(prop);
  if (!/(?:HTML|SVG)Attributes<|ComponentProps<'/.test(html)) return undefined;
  const omitted = new Set(
    /^Omit<[^,]+,([^>]+)>$/
      .exec(html.replace(/\s+/g, ' '))?.[1]
      ?.match(/'[^']+'/g)
      ?.map(name => name.slice(1, -1)) ?? [],
  );
  return prop =>
    ALWAYS.has(prop) ||
    own.has(prop) ||
    (!omitted.has(prop) &&
      (HTML.has(prop) || /^(?:aria|data)-|^on[A-Z]/.test(prop)));
};
