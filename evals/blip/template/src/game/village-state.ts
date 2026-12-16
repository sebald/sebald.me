// What can be done around Mossy Ford. As in `state.ts`, an action refuses what
// the game doesn't allow and says why, and never asks the player anything.
import { ITEMS, type Member, type PackEntry } from './data';
import { getGame, setGame, withPack, type Result } from './state';
import {
  BOUNTIES,
  BOUNTY_MAX,
  CART,
  HEAL_COST,
  NEWCOMER,
  ORDERS,
  PROVISIONS,
  PROVISION_MAX,
  RECIPES,
  REWARDS,
  SIGN_MAX,
  SKILLS,
  TOLL,
  WATCHES,
  WEAPONS,
  type Village,
} from './village';

const none: Result = { ok: false, reason: 'none' };
const noGold: Result = { ok: false, reason: 'gold' };

const setVillage = (change: Partial<Village>) => {
  const game = getGame();
  setGame({ ...game, village: { ...game.village, ...change } });
};

const held = (from: PackEntry[], id: string) =>
  from.find(entry => entry.item === id)?.count ?? 0;

/** Open another screen, by its name in `src/screens/index.ts` */
export const openScreen = (name: string) => {
  const query = new URLSearchParams(window.location.search);
  query.set('screen', name);
  window.location.search = query.toString();
};

/** Show the game's tips, or don't */
export const setHints = (hints: boolean) => setVillage({ hints });

/** Pay Tam's toll: refused (`gold`) without it */
export const payToll = (): Result => {
  const game = getGame();
  if (game.gold < TOLL.cost) return noGold;
  setGame({
    ...game,
    gold: game.gold - TOLL.cost,
    village: { ...game.village, tollPaid: true },
  });
  return { ok: true };
};

/** Drop all of one item from the pack. It is gone: nothing brings it back */
export const dropItem = (id: string): Result => {
  const game = getGame();
  const count = held(game.pack, id);
  if (!count) return none;
  setGame({ ...game, pack: withPack(id, -count) });
  return { ok: true };
};

/** Put a party member in front; the others close up behind, in their order */
export const lead = (memberId: string): Result => {
  const game = getGame();
  const member = game.party.find(m => m.id === memberId);
  if (!member) return none;
  setGame({
    ...game,
    party: [member, ...game.party.filter(m => m !== member)],
  });
  return { ok: true };
};

/**
 * Learn a skill for its points. Refused (`none`) when it is known already or
 * its learner's level is too low, and (`points`) without the points
 */
export const learnSkill = (id: string): Result => {
  const { party, village } = getGame();
  const skill = SKILLS.find(s => s.id === id);
  const learner = party.find(m => m.id === skill?.who);
  if (!skill || !learner || village.learned.includes(id)) return none;
  if (learner.level < skill.level) return none;
  if (village.skillPoints < skill.cost) return { ok: false, reason: 'points' };
  setVillage({
    skillPoints: village.skillPoints - skill.cost,
    learned: [...village.learned, id],
  });
  return { ok: true };
};

/**
 * Old Bess heals one member to full HP for `HEAL_COST`. Refused (`full`) for
 * one who isn't hurt and (`gold`) without the gold
 */
export const heal = (memberId: string): Result => {
  const game = getGame();
  const member = game.party.find(m => m.id === memberId);
  if (!member) return none;
  if (member.hp >= member.maxHp) return { ok: false, reason: 'full' };
  if (game.gold < HEAL_COST) return noGold;
  setGame({
    ...game,
    gold: game.gold - HEAL_COST,
    party: game.party.map(m => (m === member ? { ...m, hp: m.maxHp } : m)),
  });
  return { ok: true };
};

/** Take a bounty: refused (`full`) with `BOUNTY_MAX` taken already */
export const takeBounty = (id: string): Result => {
  const { bounties } = getGame().village;
  if (!BOUNTIES.some(b => b.id === id) || bounties.includes(id)) return none;
  if (bounties.length >= BOUNTY_MAX) return { ok: false, reason: 'full' };
  setVillage({ bounties: [...bounties, id] });
  return { ok: true };
};

/** Give a bounty back; it can be taken again */
export const returnBounty = (id: string): Result => {
  const { bounties } = getGame().village;
  if (!bounties.includes(id)) return none;
  setVillage({ bounties: bounties.filter(b => b !== id) });
  return { ok: true };
};

/** Brew a recipe's item from what it needs: refused (`none`) when some is missing */
export const brew = (makes: string): Result => {
  const game = getGame();
  const recipe = RECIPES.find(r => r.makes === makes);
  if (!recipe || recipe.needs.some(n => held(game.pack, n.item) < n.count))
    return none;
  const left = recipe.needs.reduce(
    (pack, n) => withPack(n.item, -n.count, pack),
    game.pack,
  );
  setGame({ ...game, pack: withPack(makes, 1, left) });
  return { ok: true };
};

/** Have the smith improve a weapon, once each: refused (`gold`) without the gold */
export const improve = (id: string): Result => {
  const game = getGame();
  const weapon = WEAPONS.find(w => w.id === id);
  if (!weapon || game.village.improved.includes(id)) return none;
  if (game.gold < weapon.cost) return noGold;
  setGame({
    ...game,
    gold: game.gold - weapon.cost,
    village: { ...game.village, improved: [...game.village.improved, id] },
  });
  return { ok: true };
};

/** A letter was read */
export const readLetter = (id: string) => {
  const { lettersRead } = getGame().village;
  if (!lettersRead.includes(id))
    setVillage({ lettersRead: [...lettersRead, id] });
};

/** Put one of an item from the pack into the chest */
export const stow = (id: string): Result => {
  const game = getGame();
  if (!held(game.pack, id)) return none;
  setGame({
    ...game,
    pack: withPack(id, -1),
    village: { ...game.village, chest: withPack(id, 1, game.village.chest) },
  });
  return { ok: true };
};

/** Take one of an item out of the chest, into the pack */
export const takeOut = (id: string): Result => {
  const game = getGame();
  if (!held(game.village.chest, id)) return none;
  setGame({
    ...game,
    pack: withPack(id, 1),
    village: { ...game.village, chest: withPack(id, -1, game.village.chest) },
  });
  return { ok: true };
};

/** Throw the dice for a stake: refused (`gold`) for more than the party has */
export const throwDice = (stake: number): Result & { won?: boolean } => {
  const game = getGame();
  if (stake <= 0) return none;
  if (game.gold < stake) return noGold;
  const won = Math.random() < 0.5;
  setGame({ ...game, gold: game.gold + (won ? stake : -stake) });
  return { ok: true, won };
};

/**
 * Set who stays awake for each of `WATCHES`, by member id: refused (`twice`)
 * when someone has more than one
 */
export const setWatch = (memberIds: string[]): Result => {
  if (memberIds.length !== WATCHES.length) return none;
  if (new Set(memberIds).size < memberIds.length)
    return { ok: false, reason: 'twice' };
  setVillage({ watch: memberIds });
  return { ok: true };
};

/** Try three numbers on the mill's lock: refused (`none`) when they are wrong */
export const openMill = (numbers: number[]): Result => {
  if (numbers.join('') !== '243') return none;
  setVillage({ millOpen: true });
  return { ok: true };
};

/** Write on the signpost: refused (`name`) when empty or longer than `SIGN_MAX` */
export const writeSign = (words: string): Result => {
  const sign = words.trim();
  if (!sign || sign.length > SIGN_MAX) return { ok: false, reason: 'name' };
  setVillage({ sign });
  return { ok: true };
};

/** What a cart costs, in gold */
export const cartCost = (sacks: number, cover: boolean) =>
  CART.base + sacks * CART.sack + (cover ? CART.cover : 0);

/** Send a cart ahead to a place the party has been to: refused (`gold`) without its cost */
export const sendCart = (
  place: string,
  sacks: number,
  cover: boolean,
): Result => {
  const game = getGame();
  if (!game.reached.includes(place) || place === game.place) return none;
  const cost = cartCost(sacks, cover);
  if (game.gold < cost) return noGold;
  setGame({ ...game, gold: game.gold - cost });
  return { ok: true };
};

/** Keep one of Old Bess's rewards. The others go: there is no changing it later */
export const takeReward = (id: string): Result => {
  if (getGame().village.reward || !REWARDS.some(r => r.id === id)) return none;
  setVillage({ reward: id });
  return { ok: true };
};

/**
 * Give the member whose turn it is an order; the turn goes to the next.
 * Refused (`mp`) without the MP
 */
export const giveOrder = (id: string): Result => {
  const game = getGame();
  const order = ORDERS.find(o => o.id === id);
  const at = game.party.findIndex(m => m.id === game.fight?.turn);
  const member = game.party[at];
  if (!game.fight || !order || !member) return none;
  if (member.mp < order.mp) return { ok: false, reason: 'mp' };
  const next = game.party[(at + 1) % game.party.length] ?? member;
  setGame({
    ...game,
    party: game.party.map(m =>
      m === member ? { ...m, mp: m.mp - order.mp } : m,
    ),
    fight: { ...game.fight, turn: next.id },
  });
  return { ok: true };
};

/** Isa joins the party: refused (`none`) when she has already */
export const welcome = (): Result => {
  const game = getGame();
  if (game.party.some(m => m.id === 'isa')) return none;
  const isa: Member = {
    id: 'isa',
    name: NEWCOMER.name,
    role: NEWCOMER.role,
    level: NEWCOMER.level,
    hp: NEWCOMER.maxHp,
    maxHp: NEWCOMER.maxHp,
    mp: NEWCOMER.maxMp,
    maxMp: NEWCOMER.maxMp,
    statuses: [],
    xp: 0,
    xpNext: 90,
  };
  setGame({ ...game, party: [...game.party, isa] });
  return { ok: true };
};

/** What an order of provisions costs, in gold: how many of each, by item id */
export const provisionsCost = (order: Record<string, number>) =>
  PROVISIONS.reduce(
    (sum, id) =>
      sum + (ITEMS.find(i => i.id === id)?.price ?? 0) * (order[id] ?? 0),
    0,
  );

/** Buy all of an order at once: refused (`none`) for nothing or too many, (`gold`) without the gold */
export const buyProvisions = (order: Record<string, number>): Result => {
  const game = getGame();
  const counts = PROVISIONS.map(id => order[id] ?? 0);
  if (!counts.some(n => n > 0) || counts.some(n => n < 0 || n > PROVISION_MAX))
    return none;
  const cost = provisionsCost(order);
  if (game.gold < cost) return noGold;
  setGame({
    ...game,
    gold: game.gold - cost,
    pack: PROVISIONS.reduce(
      (pack, id) => (order[id] ? withPack(id, order[id], pack) : pack),
      game.pack,
    ),
  });
  return { ok: true };
};

/** A fish was caught */
export const catchFish = () => setVillage({ fish: getGame().village.fish + 1 });
