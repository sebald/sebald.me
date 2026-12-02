import { Ledger, LedgerRow } from '../../../components/ledger/ledger';
import { Meter } from '../../../components/meter/meter';
import { Content, Title } from '../../../components/parts/parts';
import { Readout } from '../../../components/readout/readout';
import { Tag } from '../../../components/tag/tag';
import { Text } from '../../../components/text/text';
import { Window } from '../../../components/window/window';
import { usePixels } from '../../../providers/pixels';

interface Member {
  name: string;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  /** In words: `Poisoned`, `Asleep` */
  status?: string[];
}

interface Enemy {
  name: string;
  /** How much of it is left, 0 to 1: the player is never told more */
  health: number;
}

const PARTY: Member[] = [
  { name: 'Rowan', hp: 42, maxHp: 50, mp: 6, maxMp: 10 },
  { name: 'Mira', hp: 18, maxHp: 40, mp: 9, maxMp: 12, status: ['Poisoned'] },
  { name: 'Tobias', hp: 0, maxHp: 36, mp: 0, maxMp: 8 },
];

const ENEMIES: Enemy[] = [
  { name: 'Gremlin', health: 0.8 },
  { name: 'Hollow imp', health: 0.3 },
];

/**
 * How hurt an enemy is, the words and the cells of its bar from one list:
 * the first row whose share it is above. Never none while it lives
 */
const CONDITIONS = [
  { above: 0.75, words: 'unhurt', cells: 5 },
  { above: 0.5, words: 'hurt', cells: 3 },
  { above: 0.25, words: 'badly hurt', cells: 2 },
  { above: 0, words: 'nearly down', cells: 1 },
];
const conditionOf = (health: number) =>
  CONDITIONS.find(each => health > each.above) ?? CONDITIONS.at(-1)!;

/** The cells of a bar of `of` for a share of a pool, never none while any is left */
const cells = (value: number, max: number, of: number) =>
  value <= 0 ? 0 : Math.max(1, Math.round((value / max) * of));

export interface FightHudProps {
  party?: Member[];
  enemies?: Enemy[];
  /** Whose turn it is, by name */
  turn?: string;
}

/**
 * A fight's HUD over the scene, nothing to choose on it: the enemies in a
 * window at the top, each with a bar of how hurt it is and no number; the
 * party along the bottom, a window for each member with their name, a
 * tag for whose turn it is, HP as a bar and as current out of max, MP,
 * and any status in words. A member who has fallen keeps their window and
 * says so. The windows keep their place for the whole fight. Put it on a
 * `Stage`; on the tall one the bottom clears the bar of controls
 */
export function FightHud({
  party = PARTY,
  enemies = ENEMIES,
  turn = 'Rowan',
}: FightHudProps) {
  // Upright a card is half the stage wide: the bar has five cells, not ten
  const bar = usePixels().tall ? 5 : 10;
  return (
    <>
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-edge pb-[calc(var(--bui-bar)+--theme(--spacing-edge))]">
        <div className="pointer-events-auto flex justify-center">
          <Window>
            <Title>Enemies</Title>
            <Content>
              <Ledger>
                {enemies.map(enemy => (
                  <LedgerRow key={enemy.name} label={enemy.name}>
                    {/* The bar's cells and the words a screen reader reads (in place of
                      `3 of 5`) come from the same condition */}
                    <Meter
                      aria-label={enemy.name}
                      aria-valuetext={conditionOf(enemy.health).words}
                      variant="secondary"
                      size="compact"
                      value={conditionOf(enemy.health).cells}
                      max={5}
                    />
                  </LedgerRow>
                ))}
              </Ledger>
            </Content>
          </Window>
        </div>
        <div className="pointer-events-auto grid grid-cols-3 gap-section tall:grid-cols-2">
          {party.map(member => {
            const down = member.hp <= 0;
            return (
              <Window key={member.name}>
                <Title>
                  {member.name}
                  {member.name === turn && <Tag>Turn</Tag>}
                  {down && <Tag variant="done">Down</Tag>}
                </Title>
                <Content>
                  <Readout value={member.hp} max={member.maxHp}>
                    <span className="sr-only">{member.name} </span>HP
                  </Readout>
                  {/* A decorative repeat of the Readout above it, which says the same in words, so a screen reader skips it (`aria-hidden`); it still carries a label, as every Meter does */}
                  <Meter
                    aria-label={`${member.name} HP`}
                    aria-hidden
                    size="compact"
                    value={cells(member.hp, member.maxHp, bar)}
                    max={bar}
                  />
                  <Readout value={member.mp} max={member.maxMp}>
                    <span className="sr-only">{member.name} </span>MP
                  </Readout>
                  {member.status && (
                    <Text size="small">{member.status.join(', ')}</Text>
                  )}
                </Content>
              </Window>
            );
          })}
        </div>
      </div>
    </>
  );
}
