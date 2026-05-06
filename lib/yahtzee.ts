export type Category =
  | "ones"
  | "twos"
  | "threes"
  | "fours"
  | "fives"
  | "sixes"
  | "threeOfKind"
  | "fourOfKind"
  | "fullHouse"
  | "smallStraight"
  | "largeStraight"
  | "yahtzee"
  | "chance";

export type Section = "upper" | "lower";

export interface CategoryInfo {
  key: Category;
  label: string;
  short: string;
  hint: string;
  section: Section;
}

export const CATEGORIES: CategoryInfo[] = [
  { key: "ones", label: "Ones", short: "1s", hint: "Sum of 1s", section: "upper" },
  { key: "twos", label: "Twos", short: "2s", hint: "Sum of 2s", section: "upper" },
  { key: "threes", label: "Threes", short: "3s", hint: "Sum of 3s", section: "upper" },
  { key: "fours", label: "Fours", short: "4s", hint: "Sum of 4s", section: "upper" },
  { key: "fives", label: "Fives", short: "5s", hint: "Sum of 5s", section: "upper" },
  { key: "sixes", label: "Sixes", short: "6s", hint: "Sum of 6s", section: "upper" },
  { key: "threeOfKind", label: "Three of a Kind", short: "3×", hint: "Sum of all dice", section: "lower" },
  { key: "fourOfKind", label: "Four of a Kind", short: "4×", hint: "Sum of all dice", section: "lower" },
  { key: "fullHouse", label: "Full House", short: "FH", hint: "25", section: "lower" },
  { key: "smallStraight", label: "Small Straight", short: "Sm", hint: "30", section: "lower" },
  { key: "largeStraight", label: "Large Straight", short: "Lg", hint: "40", section: "lower" },
  { key: "yahtzee", label: "Yahtzee", short: "Y", hint: "50", section: "lower" },
  { key: "chance", label: "Chance", short: "Ch", hint: "Sum of all dice", section: "lower" },
];

export const UPPER_KEYS: Category[] = ["ones", "twos", "threes", "fours", "fives", "sixes"];
export const LOWER_KEYS: Category[] = [
  "threeOfKind",
  "fourOfKind",
  "fullHouse",
  "smallStraight",
  "largeStraight",
  "yahtzee",
  "chance",
];
export const ALL_KEYS: Category[] = [...UPPER_KEYS, ...LOWER_KEYS];

export function isYahtzeeRoll(dice: number[]): boolean {
  return dice.length === 5 && new Set(dice).size === 1;
}

function countFaces(dice: number[]): number[] {
  const c = [0, 0, 0, 0, 0, 0, 0];
  for (const d of dice) c[d]++;
  return c;
}

function hasStraight(dice: number[], len: number): boolean {
  const unique = [...new Set(dice)].sort((a, b) => a - b);
  let run = 1;
  let max = 1;
  for (let i = 1; i < unique.length; i++) {
    if (unique[i] === unique[i - 1] + 1) {
      run++;
      max = Math.max(max, run);
    } else {
      run = 1;
    }
  }
  return max >= len;
}

export function calcScore(cat: Category, dice: number[]): number {
  const sum = dice.reduce((a, b) => a + b, 0);
  const counts = countFaces(dice);
  const yahtzee = isYahtzeeRoll(dice);

  switch (cat) {
    case "ones":
      return counts[1] * 1;
    case "twos":
      return counts[2] * 2;
    case "threes":
      return counts[3] * 3;
    case "fours":
      return counts[4] * 4;
    case "fives":
      return counts[5] * 5;
    case "sixes":
      return counts[6] * 6;
    case "threeOfKind":
      return counts.some((c) => c >= 3) ? sum : 0;
    case "fourOfKind":
      return counts.some((c) => c >= 4) ? sum : 0;
    case "fullHouse": {
      if (yahtzee) return 25;
      return counts.includes(3) && counts.includes(2) ? 25 : 0;
    }
    case "smallStraight": {
      if (yahtzee) return 30;
      return hasStraight(dice, 4) ? 30 : 0;
    }
    case "largeStraight": {
      if (yahtzee) return 40;
      return hasStraight(dice, 5) ? 40 : 0;
    }
    case "yahtzee":
      return yahtzee ? 50 : 0;
    case "chance":
      return sum;
  }
}

export type Scores = Partial<Record<Category, number>>;

export interface Player {
  name: string;
  scores: Scores;
  yahtzeeBonus: number;
}

export function upperSubtotal(p: Player): number {
  return UPPER_KEYS.reduce((s, k) => s + (p.scores[k] ?? 0), 0);
}

export function upperBonus(p: Player): number {
  return upperSubtotal(p) >= 63 ? 35 : 0;
}

export function upperTotal(p: Player): number {
  return upperSubtotal(p) + upperBonus(p);
}

export function lowerSubtotal(p: Player): number {
  return LOWER_KEYS.reduce((s, k) => s + (p.scores[k] ?? 0), 0);
}

export function lowerTotal(p: Player): number {
  return lowerSubtotal(p) + p.yahtzeeBonus * 100;
}

export function totalScore(p: Player): number {
  return upperTotal(p) + lowerTotal(p);
}

export function isFilled(p: Player): boolean {
  return ALL_KEYS.every((k) => p.scores[k] !== undefined);
}

export interface GameState {
  players: [Player, Player];
  current: 0 | 1;
  dice: number[];
  held: boolean[];
  rollsLeft: number;
  hasRolled: boolean;
  turn: number;
}

export function newGame(p1Name: string, p2Name: string): GameState {
  return {
    players: [
      { name: p1Name.trim() || "Player 1", scores: {}, yahtzeeBonus: 0 },
      { name: p2Name.trim() || "Player 2", scores: {}, yahtzeeBonus: 0 },
    ],
    current: 0,
    dice: [1, 2, 3, 4, 5],
    held: [false, false, false, false, false],
    rollsLeft: 3,
    hasRolled: false,
    turn: 1,
  };
}

export function rollDice(state: GameState): GameState {
  if (state.rollsLeft <= 0) return state;
  const dice = state.dice.map((d, i) =>
    state.held[i] && state.hasRolled ? d : 1 + Math.floor(Math.random() * 6)
  );
  return {
    ...state,
    dice,
    rollsLeft: state.rollsLeft - 1,
    hasRolled: true,
  };
}

export function toggleHold(state: GameState, idx: number): GameState {
  if (!state.hasRolled || state.rollsLeft === 0) return state;
  const held = [...state.held];
  held[idx] = !held[idx];
  return { ...state, held };
}

export function canScore(state: GameState, cat: Category): boolean {
  return state.hasRolled && state.players[state.current].scores[cat] === undefined;
}

export function scoreCategory(state: GameState, cat: Category): GameState {
  if (!canScore(state, cat)) return state;
  const player = state.players[state.current];
  const points = calcScore(cat, state.dice);
  const newScores: Scores = { ...player.scores, [cat]: points };

  let bonus = player.yahtzeeBonus;
  if (
    isYahtzeeRoll(state.dice) &&
    cat !== "yahtzee" &&
    player.scores.yahtzee === 50
  ) {
    bonus = player.yahtzeeBonus + 1;
  }

  const updated: Player = { ...player, scores: newScores, yahtzeeBonus: bonus };
  const players: [Player, Player] =
    state.current === 0 ? [updated, state.players[1]] : [state.players[0], updated];

  const finished = isFilled(players[0]) && isFilled(players[1]);

  return {
    ...state,
    players,
    current: finished ? state.current : ((1 - state.current) as 0 | 1),
    dice: [1, 2, 3, 4, 5],
    held: [false, false, false, false, false],
    rollsLeft: 3,
    hasRolled: false,
    turn: state.turn + 1,
  };
}

export function gameOver(state: GameState): boolean {
  return isFilled(state.players[0]) && isFilled(state.players[1]);
}

export function winner(state: GameState): 0 | 1 | "tie" {
  const a = totalScore(state.players[0]);
  const b = totalScore(state.players[1]);
  if (a > b) return 0;
  if (b > a) return 1;
  return "tie";
}
