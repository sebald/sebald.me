import { Text, usePixels } from '@sebald/blip-ui';

import { type BoardCut, type Rule, RULES } from '../lib/office-guide';
import { BoardPicture, cutWidth } from './board-cut';
import { incidentById } from './incidents';
import { useGuideArt } from './office-guide';
import { cn } from './styles.utils';

/** A picture's room in stage pixels: beside its rule on the wide stage, on a phone a step larger, or each pixel of the art would be less than two of the screen's */
const ROOM = { wide: 36, tall: 66 };

const Picture = ({ cut, room }: { cut: BoardCut; room: number }) => {
  const incident = incidentById('INC-000');
  const art = useGuideArt(room / cutWidth(cut));
  return (
    incident && (
      <span className="grid gap-joined" style={art}>
        <BoardPicture incident={incident} cut={cut} />
        {cut.caption && (
          // The rule says the same in words
          <Text
            size="small"
            aria-hidden
            // As many lines for all, so the pictures stand on one line
            className="min-h-[2lh] tall:min-h-[3lh]"
            style={{ width: `calc(var(--px) * ${room})` }}
          >
            {cut.caption}
          </Text>
        )}
      </span>
    )
  );
};

const RuleLine = ({
  number,
  rule: { text, pictures = [] },
}: {
  number: number;
  rule: Rule;
}) => {
  const { tall } = usePixels();
  const room = tall ? ROOM.tall : ROOM.wide;
  const [picture] = pictures;
  const isOne = pictures.length === 1;
  return (
    <li className="flex gap-[1ch]">
      <span className="w-[3ch] shrink-0 text-right">{number}.</span>
      <div
        className={cn(
          'min-w-0 flex-1',
          isOne ? 'flow-root' : 'grid gap-related',
        )}
      >
        {isOne && (
          <span className="float-right ml-related">
            <Picture cut={picture!} room={room} />
          </span>
        )}
        <span>{text}</span>
        {!isOne && pictures.length > 0 && (
          <span
            className={cn(
              'flex flex-wrap items-end gap-related tall:gap-x-joined',
              isOne && 'mt-related',
            )}
          >
            {pictures.map(cut => (
              <Picture key={cut.caption ?? ''} cut={cut} room={room} />
            ))}
          </span>
        )}
      </div>
    </li>
  );
};

/** The number of the first rule in each section: they are counted through */
const FIRST = RULES.map(
  (_, i) =>
    1 + RULES.slice(0, i).reduce((sum, { rules }) => sum + rules.length, 0),
);

const Section = ({ at }: { at: number }) => {
  const { title, rules } = RULES[at]!;
  return (
    <section className="grid content-start gap-related">
      <h3 className="m-0 text-[1em] text-(--bui-heading)">{title}</h3>
      <ol className="m-0 grid list-none gap-related p-0">
        {rules.map((rule, i) => (
          <RuleLine key={rule.text} number={FIRST[at]! + i} rule={rule} />
        ))}
      </ol>
    </section>
  );
};

/** Beside each other on the wide stage: how to play, and what the statements mean */
const COLUMNS = [[0, 1, 2], [3]];

/** The goal, the board, playing and the statements, with a piece of Day One's board where words alone are hard to picture */
export const RulesPage = () => (
  <div className="grid gap-section not-tall:grid-cols-2">
    {COLUMNS.map(sections => (
      <div key={sections.join()} className="grid content-start gap-section">
        {sections.map(at => (
          <Section key={at} at={at} />
        ))}
      </div>
    ))}
  </div>
);
