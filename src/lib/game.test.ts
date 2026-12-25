import { describe, expect, it } from "vitest";
import {
  bidOrder, createGame, currentRound, forbiddenBid, handSequence, maxHand, nextCell, points,
  roundStatus, roundWarning, score, setCell, standings, type Field, type Game,
} from "./game";

const names = ["ana", "bia", "caio"];
const newGame = (top = 3) => createGame(names.map((id) => ({ id, name: id })), top);

/** Preenche a rodada com um número por jogador, na ordem da mesa. */
function fill(game: Game, round: number, field: Field, values: number[]): Game {
  return values.reduce((g, v, i) => setCell(g, { round, field, playerId: names[i]! }, v), game);
}

describe("pontos", () => {
  it.each([
    [0, 0, 5], [1, 1, 9], [2, 2, 11], [3, 3, 13], [10, 10, 27],
    [3, 1, -4], [0, 1, -2], [1, 4, -6],
  ])("aposta %i, fez %i: %i", (bid, tricks, expected) => {
    expect(points(bid, tricks)).toBe(expected);
  });
});

describe("rodadas", () => {
  it.each([[3, 17], [4, 12], [5, 10], [6, 8], [7, 7], [8, 6]])(
    "%i jogadores: até %i cartas", (n, hand) => expect(maxHand(n)).toBe(hand),
  );

  it("desce até 1 e sobe de novo", () => {
    expect(handSequence(3)).toEqual([3, 2, 1, 1, 2, 3]);
  });

  it("muda quem abre as apostas", () => {
    expect(bidOrder(newGame(), 1).map((p) => p.id)).toEqual(["bia", "caio", "ana"]);
    expect(bidOrder(newGame(), 3).map((p) => p.id)).toEqual(names);
  });
});

describe("aposta proibida", () => {
  it("só limita o último da ordem", () => {
    const game = fill(newGame(), 0, "bids", [1, 1]);
    expect(forbiddenBid(game, 0, "caio")).toBe(1);
    expect(forbiddenBid(game, 0, "ana")).toBeNull();
  });

  it("não existe se a soma já passou, nem com aposta faltando", () => {
    expect(forbiddenBid(fill(newGame(), 0, "bids", [2, 2]), 0, "caio")).toBeNull();
    expect(forbiddenBid(fill(newGame(), 0, "bids", [1]), 0, "caio")).toBeNull();
  });
});

describe("anotação e correção", () => {
  it("avança pelas apostas, espera o jogo e avança pelas vazas", () => {
    let game = fill(newGame(), 0, "bids", [1, 1]);
    expect(nextCell(game, 0)?.playerId).toBe("caio");
    game = fill(game, 0, "bids", [1, 1, 0]);
    expect(roundStatus(game, 0)).toBe("playing");
    expect(nextCell(game, 0)).toBeNull();
    game = fill(game, 0, "tricks", [1]);
    expect(nextCell(game, 0)).toEqual({ round: 0, field: "tricks", playerId: "bia" });
  });

  it("recalcula o total ao corrigir uma rodada antiga", () => {
    let game = fill(fill(newGame(), 0, "bids", [1, 1, 0]), 0, "tricks", [1, 2, 0]);
    game = fill(fill(game, 1, "bids", [0, 0, 0]), 1, "tricks", [0, 1, 1]);
    expect(names.map((id) => score(game, id))).toEqual([14, -4, 3]);
    game = setCell(game, { round: 0, field: "bids", playerId: "bia" }, 2);
    expect(score(game, "bia")).toBe(9);
  });

  it("apagar um número reabre a rodada", () => {
    let game = fill(fill(newGame(), 0, "bids", [1, 1, 0]), 0, "tricks", [1, 2, 0]);
    expect(currentRound(game)).toBe(1);
    game = setCell(game, { round: 0, field: "tricks", playerId: "bia" }, null);
    expect(currentRound(game)).toBe(0);
  });

  it("avisa quando os números não fecham", () => {
    const bids = fill(newGame(), 0, "bids", [1, 1, 0]);
    expect(roundWarning(bids, 0)).toBeNull();
    expect(roundWarning(fill(newGame(), 0, "bids", [1, 1, 1]), 0)).toMatch(/apostas somam 3/);
    expect(roundWarning(fill(bids, 0, "tricks", [1, 1, 0]), 0)).toMatch(/^Falta 1 vaza\./);
    expect(roundWarning(fill(bids, 0, "tricks", [3, 1]), 0)).toMatch(/^1 vaza a mais/);
    expect(roundWarning(fill(bids, 0, "tricks", [1, 2, 0]), 0)).toBeNull();
  });

  it("empatados dividem a posição", () => {
    const game = fill(fill(newGame(), 0, "bids", [1, 1, 0]), 0, "tricks", [1, 1, 1]);
    expect(standings(game).map((s) => s.place)).toEqual([1, 1, 3]);
  });
});
