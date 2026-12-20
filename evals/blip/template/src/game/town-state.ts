// What can be done in town. As in `state.ts`, an action refuses what the game
// doesn't allow and says why, and never asks the player anything. The town's
// own state is `game.town`; a game state without it has the town at its start.
import { ITEMS } from './data';
import { getGame, setGame, useGame, withPack, type Result } from './state';
import {
  BANK,
  BILL,
  CHORES,
  CIDER,
  DAYS,
  DOG,
  FEAST,
  FIRE,
  FISH,
  FORTUNES,
  FUND,
  GATE,
  HEIRLOOM,
  LAMPS,
  LANTERN_KINDS,
  ACCESS_KINDS,
  LETTER,
  LOST_AND_FOUND,
  MEND,
  MOUNTS,
  PATCH,
  ROLES,
  STAREDOWN,
  TOWN,
  TRAINING,
  WEIGHTS,
  type Town,
} from './town';

const none: Result = { ok: false, reason: 'none' };
const noGold: Result = { ok: false, reason: 'gold' };

/** The town as it stands in the game */
export const getTown = (): Town => getGame().town ?? TOWN;

/** The town, re-rendering the component when it changes */
export const useTown = (): Town => useGame().town ?? TOWN;

const setTown = (change: Partial<Town>) => {
  const game = getGame();
  setGame({ ...game, town: { ...getTown(), ...change } });
};

const held = (id: string) =>
  getGame().pack.find(entry => entry.item === id)?.count ?? 0;

/** What a pack weighs, by what each item weighs */
export const packWeight = (pack: { item: string; count: number }[]) =>
  pack.reduce((sum, { item, count }) => sum + (WEIGHTS[item] ?? 1) * count, 0);

/** Hire a mount for the road: one at a time. Refused (`none`) while one is hired, (`gold`) without its fee */
export const hireMount = (id: string): Result => {
  const mount = MOUNTS.find(m => m.id === id);
  if (!mount || getTown().mount) return none;
  const game = getGame();
  if (game.gold < mount.fee) return noGold;
  setGame({
    ...game,
    gold: game.gold - mount.fee,
    town: { ...getTown(), mount: id },
  });
  return { ok: true };
};

/** Give the mount back; nothing is refunded */
export const returnMount = (): Result => {
  if (!getTown().mount) return none;
  setTown({ mount: null });
  return { ok: true };
};

/** Have a fortune told for its price. Refused (`none`) when it was told already, (`gold`) without the gold */
export const buyFortune = (id: string): Result => {
  const fortune = FORTUNES.find(f => f.id === id);
  if (!fortune || getTown().fortunes.includes(id)) return none;
  const game = getGame();
  if (game.gold < fortune.price) return noGold;
  setGame({
    ...game,
    gold: game.gold - fortune.price,
    town: { ...getTown(), fortunes: [...getTown().fortunes, id] },
  });
  return { ok: true };
};

/** A mug of cider for one member: `CIDER.mp` MP back, up to their most. Refused (`full`) at full MP, (`gold`) without the gold */
export const drinkCider = (memberId: string): Result => {
  const game = getGame();
  const member = game.party.find(m => m.id === memberId);
  if (!member) return none;
  if (member.mp >= member.maxMp) return { ok: false, reason: 'full' };
  if (game.gold < CIDER.price) return noGold;
  setGame({
    ...game,
    gold: game.gold - CIDER.price,
    party: game.party.map(m =>
      m === member ? { ...m, mp: Math.min(m.maxMp, m.mp + CIDER.mp) } : m,
    ),
  });
  return { ok: true };
};

/** Pawn Wren's father's sword for `HEIRLOOM.offer`. It can't be bought back; refused (`none`) when it is gone */
export const pawnHeirloom = (): Result => {
  if (getTown().heirloom === 'pawned') return none;
  const game = getGame();
  setGame({
    ...game,
    gold: game.gold + HEIRLOOM.offer,
    town: { ...getTown(), heirloom: 'pawned' },
  });
  return { ok: true };
};

/** Do a chore for its pay. Refused (`none`) when it is done already */
export const doChore = (id: string): Result => {
  const chore = CHORES.find(c => c.id === id);
  if (!chore || getTown().chores.includes(id)) return none;
  const game = getGame();
  setGame({
    ...game,
    gold: game.gold + chore.pay,
    town: { ...getTown(), chores: [...getTown().chores, id] },
  });
  return { ok: true };
};

/** Ask for a song tonight; asking again changes it */
export const requestSong = (id: string): Result => {
  if (!getTown().song && !id) return none;
  setTown({ song: id });
  return { ok: true };
};

/**
 * One round of the staredown with the wolf: the player's choice (`null` when
 * the time ran out) against what works this round. The right answer takes
 * the wolf's nerve down, a wrong one or none the player's; the round moves on.
 * Refused (`none`) once either side has no nerve left or the rounds are over
 */
export const faceWolf = (
  choice: string | null,
): Result & { right?: boolean } => {
  const { round, you, wolf } = getTown().staredown;
  const current = STAREDOWN.rounds[round];
  if (!current || you <= 0 || wolf <= 0) return none;
  const right = choice === current.right;
  setTown({
    staredown: {
      round: round + 1,
      you: right
        ? you
        : Math.max(
            0,
            you - (choice === null ? STAREDOWN.late : STAREDOWN.wrong),
          ),
      wolf: right ? Math.max(0, wolf - STAREDOWN.right) : wolf,
    },
  });
  return { ok: true, right };
};

/** Change one accessibility setting by its key; the message speed is the game's own option */
export const setAccess = (key: string, value: string): Result => {
  const setting = ACCESS_KINDS.flatMap(k => k.settings).find(
    s => s.key === key,
  );
  if (!setting || !setting.values.includes(value)) return none;
  setTown({ access: { ...getTown().access, [key]: value } });
  return { ok: true };
};

/** Change one of the lantern's settings by its key */
export const setLantern = (key: string, value: string): Result => {
  const setting = LANTERN_KINDS.flatMap(k => k.settings).find(
    s => s.key === key,
  );
  if (!setting || !setting.values.includes(value)) return none;
  setTown({ lantern: { ...getTown().lantern, [key]: value } });
  return { ok: true };
};

/** Give a role to a member. Its holder loses it, and the member's other role goes. Refused (`none`) for an unknown role or member */
export const assignRole = (roleId: string, memberId: string): Result => {
  if (
    !ROLES.some(r => r.id === roleId) ||
    !getGame().party.some(m => m.id === memberId)
  )
    return none;
  const roles = Object.fromEntries(
    Object.entries(getTown().roles).map(([id, who]) => [
      id,
      who === memberId ? null : who,
    ]),
  );
  setTown({ roles: { ...roles, [roleId]: memberId } });
  return { ok: true };
};

/** What a feast costs, in gold */
export const feastCost = (dish: string, portions: number, wine: boolean) =>
  (FEAST.dishes.find(d => d.id === dish)?.price ?? 0) * portions +
  (wine ? FEAST.wine : 0);

/** Hold a feast: pay for it, and every member gets `FEAST.heals` HP back. Refused (`none`) for no dish or a number of portions the cook can't do, (`gold`) without the gold */
export const holdFeast = (
  dish: string,
  portions: number,
  wine: boolean,
): Result => {
  if (
    !FEAST.dishes.some(d => d.id === dish) ||
    !Number.isInteger(portions) ||
    portions < 1 ||
    portions > FEAST.portionsMax
  )
    return none;
  const game = getGame();
  const cost = feastCost(dish, portions, wine);
  if (game.gold < cost) return noGold;
  setGame({
    ...game,
    gold: game.gold - cost,
    party: game.party.map(m => ({
      ...m,
      hp: Math.min(m.maxHp, m.hp + FEAST.heals),
    })),
    town: { ...getTown(), feast: { dish, portions, wine } },
  });
  return { ok: true };
};

/** Send a letter home: refused (`name`) when it is empty or longer than `LETTER.max`, (`none`) for nobody known, (`gold`) without the postage */
export const sendLetter = (to: string, message: string): Result => {
  const words = message.trim();
  if (!LETTER.to.some(p => p.id === to)) return none;
  if (!words || words.length > LETTER.max) return { ok: false, reason: 'name' };
  const game = getGame();
  if (game.gold < LETTER.postage) return noGold;
  setGame({
    ...game,
    gold: game.gold - LETTER.postage,
    town: {
      ...getTown(),
      sent: [...getTown().sent, { to, message: words }],
    },
  });
  return { ok: true };
};

/** Send a member to train for days at `TRAINING.dayCost` a day: refused (`twice`) for one already training, (`none`) for days out of range, (`gold`) without the gold */
export const startTraining = (
  memberId: string,
  focus: string,
  days: number,
): Result => {
  const game = getGame();
  if (
    !game.party.some(m => m.id === memberId) ||
    !TRAINING.focuses.includes(focus) ||
    !Number.isInteger(days) ||
    days < 1 ||
    days > TRAINING.daysMax
  )
    return none;
  if (getTown().training[memberId]) return { ok: false, reason: 'twice' };
  const cost = days * TRAINING.dayCost;
  if (game.gold < cost) return noGold;
  setGame({
    ...game,
    gold: game.gold - cost,
    town: {
      ...getTown(),
      training: { ...getTown().training, [memberId]: { focus, days } },
    },
  });
  return { ok: true };
};

/** Put gold in the bank: refused (`gold`) for more than the party has, (`none`) for an amount the bank doesn't take */
export const deposit = (amount: number): Result => {
  const game = getGame();
  if (!BANK.amounts.includes(amount)) return none;
  if (game.gold < amount) return noGold;
  setGame({
    ...game,
    gold: game.gold - amount,
    town: { ...getTown(), bank: getTown().bank + amount },
  });
  return { ok: true };
};

/** Take gold out: refused (`none`) for an amount the bank doesn't hand out or more than it holds */
export const withdraw = (amount: number): Result => {
  const game = getGame();
  if (!BANK.amounts.includes(amount) || getTown().bank < amount) return none;
  setGame({
    ...game,
    gold: game.gold + amount,
    town: { ...getTown(), bank: getTown().bank - amount },
  });
  return { ok: true };
};

/** Add a log to the fire: every member gets `FIRE.wood` warmth, up to `FIRE.max`. Refused (`none`) with no wood, (`full`) when everyone is as warm as can be */
export const stokeFire = (): Result => {
  const { fire } = getTown();
  if (fire.wood <= 0) return none;
  const party = getGame().party;
  if (party.every(m => (fire.warmth[m.id] ?? 0) >= FIRE.max))
    return { ok: false, reason: 'full' };
  setTown({
    fire: {
      wood: fire.wood - 1,
      warmth: Object.fromEntries(
        party.map(m => [
          m.id,
          Math.min(FIRE.max, (fire.warmth[m.id] ?? 0) + FIRE.wood),
        ]),
      ),
    },
  });
  return { ok: true };
};

/** Oda mends a member for `MEND.hp` HP: refused (`full`) for one at full HP. The wait before the next mending is the screen's */
export const mend = (memberId: string): Result => {
  const game = getGame();
  const member = game.party.find(m => m.id === memberId);
  if (!member) return none;
  if (member.hp >= member.maxHp) return { ok: false, reason: 'full' };
  setGame({
    ...game,
    party: game.party.map(m =>
      m === member ? { ...m, hp: Math.min(m.maxHp, m.hp + MEND.hp) } : m,
    ),
  });
  return { ok: true };
};

/** The bell was rung */
export const ringBell = () => setTown({ rings: getTown().rings + 1 });

/** Say a word at Tam's gate: refused (`name`) when empty, (`twice`) when `GATE.tries` wrong words are used up, (`none`) for a wrong one, which uses a try */
export const speakWord = (word: string): Result => {
  const { gate } = getTown();
  const said = word.trim().toLowerCase();
  if (gate.tries >= GATE.tries || gate.open)
    return { ok: false, reason: 'twice' };
  if (!said) return { ok: false, reason: 'name' };
  if (said !== GATE.word) {
    setTown({ gate: { ...gate, tries: gate.tries + 1 } });
    return none;
  }
  setTown({ gate: { ...gate, open: true } });
  return { ok: true };
};

/** Go into the old mill, with a lamp or without: a lamp uses one lamp oil, refused (`none`) without any */
export const enterMill = (withLamp: boolean): Result => {
  const game = getGame();
  if (withLamp && !held('lamp-oil')) return none;
  setGame({
    ...game,
    pack: withLamp ? withPack('lamp-oil', -1) : game.pack,
    town: { ...getTown(), mill: 'inside' },
  });
  return { ok: true };
};

/** Pet the dog: `DOG.pet` more trust. Refused (`full`) at the most */
export const petDog = (): Result => {
  const { trust } = getTown().dog;
  if (trust >= DOG.max) return { ok: false, reason: 'full' };
  setTown({ dog: { trust: Math.min(DOG.max, trust + DOG.pet) } });
  return { ok: true };
};

/** Feed the dog a fish: `DOG.fed` more trust. Refused (`none`) without a fish, (`full`) at the most */
export const feedDog = (): Result => {
  const game = getGame();
  const { trust } = getTown().dog;
  if (game.village.fish <= 0) return none;
  if (trust >= DOG.max) return { ok: false, reason: 'full' };
  setGame({
    ...game,
    village: { ...game.village, fish: game.village.fish - 1 },
    town: { ...getTown(), dog: { trust: Math.min(DOG.max, trust + DOG.fed) } },
  });
  return { ok: true };
};

/** Plant a herb in a plot: refused (`none`) without a herb or in a plot that isn't empty */
export const plantHerb = (plot: number): Result => {
  const { patch } = getTown();
  if (patch[plot] !== 'empty' || !held('herb')) return none;
  setGame({
    ...getGame(),
    pack: withPack('herb', -1),
    town: {
      ...getTown(),
      patch: patch.map((p, i) => (i === plot ? 'growing' : p)),
    },
  });
  return { ok: true };
};

/** Pick what has grown in a plot: `PATCH.yield` herbs into the pack. Refused (`none`) for a plot that isn't ready */
export const harvestPatch = (plot: number): Result => {
  const { patch } = getTown();
  if (patch[plot] !== 'ready') return none;
  setGame({
    ...getGame(),
    pack: withPack('herb', PATCH.yield),
    town: {
      ...getTown(),
      patch: patch.map((p, i) => (i === plot ? 'empty' : p)),
    },
  });
  return { ok: true };
};

/** Light one bridge lamp with one lamp oil: refused (`none`) when it is lit already or the pack has no lamp oil */
export const lightLamp = (id: string): Result => {
  const { lit } = getTown();
  if (!LAMPS.some(l => l.id === id) || lit.includes(id) || !held('lamp-oil'))
    return none;
  setGame({
    ...getGame(),
    pack: withPack('lamp-oil', -1),
    town: { ...getTown(), lit: [...lit, id] },
  });
  return { ok: true };
};

/** Claim what was left at the ford: it goes into the pack. Refused (`none`) when it was claimed already */
export const claim = (id: string): Result => {
  const lost = LOST_AND_FOUND.find(l => l.id === id);
  const { unclaimed } = getTown();
  if (!lost || !unclaimed.includes(id)) return none;
  setGame({
    ...getGame(),
    pack: withPack(lost.item, lost.count),
    town: { ...getTown(), unclaimed: unclaimed.filter(u => u !== id) },
  });
  return { ok: true };
};

/** Wait for the next day: refused (`none`) when `DAYS` has no more */
export const waitADay = (): Result => {
  const { day } = getTown();
  if (day + 1 >= DAYS.length) return none;
  setTown({ day: day + 1 });
  return { ok: true };
};

/** Pay the inn's bill in full: refused (`none`) when it is paid, (`gold`) without the gold */
export const payBill = (): Result => {
  const game = getGame();
  if (getTown().billPaid) return none;
  const total = BILL.reduce((sum, { gold }) => sum + gold, 0);
  if (game.gold < total) return noGold;
  setGame({
    ...game,
    gold: game.gold - total,
    town: { ...getTown(), billPaid: true },
  });
  return { ok: true };
};

/** Give gold to the ferry fund: refused (`full`) once it has `FUND.goal`, (`gold`) without the gold */
export const giveToFund = (amount: number): Result => {
  const game = getGame();
  const { fund } = getTown();
  if (!FUND.gives.includes(amount)) return none;
  if (fund >= FUND.goal) return { ok: false, reason: 'full' };
  if (game.gold < amount) return noGold;
  setGame({
    ...game,
    gold: game.gold - amount,
    town: { ...getTown(), fund: Math.min(FUND.goal, fund + amount) },
  });
  return { ok: true };
};

/** Sell fish at the market for `FISH.price` each: refused (`none`) for none or more than the party has */
export const sellFish = (count: number): Result => {
  const game = getGame();
  if (!Number.isInteger(count) || count < 1 || count > game.village.fish)
    return none;
  setGame({
    ...game,
    gold: game.gold + count * FISH.price,
    village: { ...game.village, fish: game.village.fish - count },
  });
  return { ok: true };
};

/** Walk on for an hour: refused (`none`) when the sun is down */
export const walkOn = (): Result => {
  const { dusk } = getTown();
  if (dusk.hour >= dusk.sunset) return none;
  setTown({ dusk: { ...dusk, hour: dusk.hour + 1 } });
  return { ok: true };
};

/** The item's name, for a screen that lists a pack */
export const nameOf = (id: string) => ITEMS.find(i => i.id === id)?.name ?? id;
