import type { ManifestExport } from '../build/manifest.ts';

const ALWAYS = new Set(['children', 'key', 'ref']);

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
