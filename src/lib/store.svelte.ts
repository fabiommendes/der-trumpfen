import type { Cell, Game } from "./game";

const KEY = "der-trumpfen";
const HISTORY_LIMIT = 100;

/** Estado anterior a uma ação, com o que é preciso para desfazê-la e mostrar onde foi. */
interface Step {
  label: string;
  cell: Cell | null;
  game: Game | null;
}

interface Saved {
  game: Game | null;
  past: Step[];
  future: Step[];
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

function isGame(v: unknown): v is Game {
  return (
    isRecord(v) && Array.isArray(v.players) && v.players.length > 0 && Array.isArray(v.rounds) &&
    v.rounds.length > 0 && v.rounds.every((r) => isRecord(r) && isRecord(r.bids) && isRecord(r.tricks))
  );
}

function parse(text: string | null): Saved | null {
  if (!text) return null;
  try {
    const data: unknown = JSON.parse(text);
    if (!isRecord(data) || !(data.game === null || isGame(data.game))) return null;
    if (!Array.isArray(data.past) || !Array.isArray(data.future)) return null;
    return data as unknown as Saved;
  } catch {
    return null;
  }
}

class Store {
  game = $state.raw<Game | null>(null);
  past = $state.raw<Step[]>([]);
  future = $state.raw<Step[]>([]);
  saveFailed = $state(false);

  constructor() {
    const text = localStorage.getItem(KEY);
    const saved = parse(text);
    if (saved) this.#assign(saved);
    // Dado ilegível vai para outra chave, para a próxima gravação não apagá-lo.
    else if (text) localStorage.setItem(`${KEY}-ilegivel`, text);

    // Outra aba gravou: adota o estado dela em vez de sobrescrevê-lo depois.
    addEventListener("storage", (event) => {
      if (event.key !== KEY) return;
      const other = parse(event.newValue);
      if (other) this.#assign(other);
    });
  }

  commit(label: string, game: Game, cell: Cell | null = null) {
    this.past = [...this.past, { label, cell, game: this.game }].slice(-HISTORY_LIMIT);
    this.future = [];
    this.game = game;
    this.#save();
  }

  /** Devolve a ação desfeita. */
  undo(): Step | null {
    const step = this.past.at(-1);
    if (!step) return null;
    this.future = [...this.future, { ...step, game: this.game }];
    this.past = this.past.slice(0, -1);
    this.game = step.game;
    this.#save();
    return step;
  }

  /** Devolve a ação refeita. */
  redo(): Step | null {
    const step = this.future.at(-1);
    if (!step) return null;
    this.past = [...this.past, { ...step, game: this.game }];
    this.future = this.future.slice(0, -1);
    this.game = step.game;
    this.#save();
    return step;
  }

  #assign({ game, past, future }: Saved) {
    this.game = game;
    this.past = past;
    this.future = future;
  }

  #save() {
    const data: Saved = { game: this.game, past: this.past, future: this.future };
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      this.saveFailed = false;
    } catch {
      this.saveFailed = true;
    }
  }
}

export const store = new Store();
