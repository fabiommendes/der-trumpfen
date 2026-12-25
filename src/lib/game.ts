// Regras do Der Trumpfen. Funções puras: recebem uma partida e devolvem outra.

export const DECK_SIZE = 52;
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 8;

export const SUITS = ["spades", "hearts", "clubs", "diamonds"] as const;
export type Suit = (typeof SUITS)[number];

export const SUIT_NAMES: Record<Suit, string> = {
  spades: "Espadas",
  hearts: "Copas",
  clubs: "Paus",
  diamonds: "Ouros",
};

export interface Player {
  id: string;
  name: string;
}

/** Números anotados por jogador. Jogador ausente ainda não foi anotado. */
export type Tally = Record<string, number>;

export interface Round {
  hand: number;
  trump: Suit | null;
  bids: Tally;
  tricks: Tally;
}

export interface Game {
  /** Na ordem da mesa. O primeiro abre as apostas da primeira rodada. */
  players: Player[];
  rounds: Round[];
}

export type Field = "bids" | "tricks";

export interface Cell {
  round: number;
  field: Field;
  playerId: string;
}

export type RoundStatus = "betting" | "playing" | "done";

/** Maior mão possível deixando ao menos uma carta para abrir o trunfo. */
export function maxHand(playerCount: number): number {
  return Math.floor((DECK_SIZE - 1) / playerCount);
}

/** Mãos de `top` até 1 e de 1 até `top`. A rodada de 1 carta acontece duas vezes. */
export function handSequence(top: number): number[] {
  const down = Array.from({ length: top }, (_, i) => top - i);
  return [...down, ...down.toReversed()];
}

export function points(bid: number, tricks: number): number {
  if (bid !== tricks) return -2 * Math.abs(bid - tricks);
  return bid === 0 ? 5 : 7 + 2 * bid;
}

export function createGame(players: Player[], top: number): Game {
  return {
    players,
    rounds: handSequence(top).map((hand) => ({ hand, trump: null, bids: {}, tricks: {} })),
  };
}

export function roundAt(game: Game, index: number): Round {
  const round = game.rounds[index];
  if (!round) throw new RangeError(`rodada ${index} não existe`);
  return round;
}

/** Jogadores na ordem de aposta. Quem abre muda a cada rodada. */
export function bidOrder(game: Game, roundIndex: number): Player[] {
  const start = roundIndex % game.players.length;
  return [...game.players.slice(start), ...game.players.slice(0, start)];
}

export function total(tally: Tally): number {
  return Object.values(tally).reduce((sum, n) => sum + n, 0);
}

function isFilled(game: Game, tally: Tally): boolean {
  return game.players.every((p) => tally[p.id] !== undefined);
}

export function roundStatus(game: Game, index: number): RoundStatus {
  const round = roundAt(game, index);
  if (!isFilled(game, round.bids)) return "betting";
  return isFilled(game, round.tricks) ? "done" : "playing";
}

/** Primeira rodada incompleta, ou a última se todas acabaram. */
export function currentRound(game: Game): number {
  const index = game.rounds.findIndex((_, i) => roundStatus(game, i) !== "done");
  return index === -1 ? game.rounds.length - 1 : index;
}

export function isFinished(game: Game): boolean {
  return game.rounds.every((_, i) => roundStatus(game, i) === "done");
}

/**
 * Aposta proibida para o jogador: a que faria a soma fechar no número de cartas.
 * Só vale para o último da ordem, e só depois que os outros apostaram.
 */
export function forbiddenBid(game: Game, index: number, playerId: string): number | null {
  const { hand, bids } = roundAt(game, index);
  const order = bidOrder(game, index);
  if (order.at(-1)?.id !== playerId) return null;
  const others = order.slice(0, -1).map((p) => bids[p.id]);
  let sum = 0;
  for (const bid of others) {
    if (bid === undefined) return null;
    sum += bid;
  }
  return sum <= hand ? hand - sum : null;
}

/** Problema na rodada que a mesa precisa conferir, ou null. */
export function roundWarning(game: Game, index: number): string | null {
  const { hand, bids, tricks } = roundAt(game, index);
  if (isFilled(game, bids) && total(bids) === hand) {
    return `As apostas somam ${hand}, igual ao número de cartas. Uma delas deve estar errada.`;
  }
  const gap = hand - total(tricks);
  if (gap < 0) return `${plural(-gap, "vaza")} a mais. A rodada só tem ${hand}.`;
  if (gap > 0 && isFilled(game, tricks)) {
    return `${gap === 1 ? "Falta" : "Faltam"} ${plural(gap, "vaza")}. A rodada tem ${hand}.`;
  }
  return null;
}

export function roundPoints(round: Round, playerId: string): number | null {
  const bid = round.bids[playerId];
  const tricks = round.tricks[playerId];
  return bid === undefined || tricks === undefined ? null : points(bid, tricks);
}

export function score(game: Game, playerId: string): number {
  return game.rounds.reduce((sum, round) => sum + (roundPoints(round, playerId) ?? 0), 0);
}

export interface Standing {
  player: Player;
  score: number;
  hits: number;
  /** Empatados dividem a mesma posição. */
  place: number;
}

export function standings(game: Game): Standing[] {
  const rows = game.players.map((player) => ({
    player,
    score: score(game, player.id),
    hits: game.rounds.filter((r) => (roundPoints(r, player.id) ?? 0) > 0).length,
  }));
  return rows
    .map((row) => ({ ...row, place: 1 + rows.filter((r) => r.score > row.score).length }))
    .sort((a, b) => a.place - b.place);
}

/** Próxima célula a preencher na rodada. Null quando a mesa está jogando ou a rodada acabou. */
export function nextCell(game: Game, index: number): Cell | null {
  const round = roundAt(game, index);
  const order = bidOrder(game, index);
  const missingBid = order.find((p) => round.bids[p.id] === undefined);
  if (missingBid) return { round: index, field: "bids", playerId: missingBid.id };
  if (Object.keys(round.tricks).length === 0) return null;
  const missingTricks = order.find((p) => round.tricks[p.id] === undefined);
  return missingTricks ? { round: index, field: "tricks", playerId: missingTricks.id } : null;
}

function updateRound(game: Game, index: number, change: (round: Round) => Round): Game {
  return { ...game, rounds: game.rounds.map((r, i) => (i === index ? change(r) : r)) };
}

/** Anota um número na célula. Com `value` null, apaga. */
export function setCell(game: Game, cell: Cell, value: number | null): Game {
  return updateRound(game, cell.round, (round) => {
    const { [cell.playerId]: _, ...rest } = round[cell.field];
    return { ...round, [cell.field]: value === null ? rest : { ...rest, [cell.playerId]: value } };
  });
}

export function setTrump(game: Game, index: number, trump: Suit | null): Game {
  return updateRound(game, index, (round) => ({ ...round, trump }));
}

export function plural(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

export function signed(n: number): string {
  return n > 0 ? `+${n}` : String(n).replace("-", "\u2212");
}
