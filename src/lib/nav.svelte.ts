import { currentRound, nextCell, type Cell } from "./game";
import { store } from "./store.svelte";

export type View = "partida" | "placar" | "regras" | "nova" | "mesa";
const VIEWS: readonly string[] = ["partida", "placar", "regras", "nova", "mesa"];

function viewFromHash(): View {
  const name = location.hash.replace("#/", "");
  if (name === "regras") return name;
  if (!store.game) return "nova";
  return VIEWS.includes(name) ? (name as View) : "partida";
}

/** O que está na tela. Não entra no histórico de desfazer. */
class Nav {
  view = $state<View>(viewFromHash());
  round = $state(store.game ? currentRound(store.game) : 0);
  /** Célula escolhida à mão. Sem ela, vale a próxima vazia. */
  #picked = $state.raw<Cell | null>(null);

  constructor() {
    addEventListener("hashchange", () => (this.view = viewFromHash()));
  }

  get cell(): Cell | null {
    if (this.#picked) return this.#picked;
    return store.game ? nextCell(store.game, this.round) : null;
  }

  go(view: View) {
    location.hash = `/${view}`;
    this.view = viewFromHash();
    scrollTo(0, 0);
  }

  openRound(round: number) {
    this.round = round;
    this.#picked = null;
  }

  pick(cell: Cell | null) {
    if (cell) this.round = cell.round;
    this.#picked = cell;
  }

  undo() {
    this.#follow(store.undo()?.cell);
  }

  redo() {
    this.#follow(store.redo()?.cell, false);
  }

  /** Leva a tela até a célula que mudou, para a pessoa ver o que aconteceu. */
  #follow(cell: Cell | null | undefined, select = true) {
    this.#picked = null;
    if (!store.game) return this.go("nova");
    if (this.round >= store.game.rounds.length) this.round = currentRound(store.game);
    if (!cell) return;
    this.round = cell.round;
    if (select) this.#picked = cell;
    if (this.view !== "partida") this.go("partida");
  }
}

export const nav = new Nav();
