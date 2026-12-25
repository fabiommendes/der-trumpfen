<script lang="ts">
  import {
    bidOrder, currentRound, forbiddenBid, isFinished, plural, points, roundAt, roundPoints,
    roundStatus, roundWarning, score, setCell, setTrump, signed, SUIT_NAMES, SUITS, total,
    type Cell, type Field, type Game, type Suit,
  } from "../lib/game";
  import { nav } from "../lib/nav.svelte";
  import { store } from "../lib/store.svelte";
  import BidCard from "../ui/BidCard.svelte";
  import Icon from "../ui/Icon.svelte";
  import SuitMark from "../ui/SuitMark.svelte";

  let { game }: { game: Game } = $props();

  const index = $derived(nav.round);
  const round = $derived(roundAt(game, index));
  const order = $derived(bidOrder(game, index));
  const status = $derived(roundStatus(game, index));
  const current = $derived(currentRound(game));
  const warning = $derived(roundWarning(game, index));
  const cell = $derived(nav.cell);
  const opener = $derived(order[0]?.name ?? "");

  const nameOf = (id: string) => game.players.find((p) => p.id === id)?.name ?? "";
  const target = $derived(cell ? nameOf(cell.playerId) : "");
  const value = $derived(cell ? round[cell.field][cell.playerId] : undefined);
  const forbidden = $derived(cell?.field === "bids" ? forbiddenBid(game, index, cell.playerId) : null);
  /** Vazas que sobram para o jogador escolhido, dado o que os outros fizeram. */
  const left = $derived(cell ? round.hand - total(round.tricks) + (round.tricks[cell.playerId] ?? 0) : 0);

  let blockedTap = $state(false);
  let tooBig = $state(false);
  /** Dígito digitado que ainda pode virar um número maior: com 12 cartas, "1" pode ser 1, 10, 11 ou 12. */
  let pending = $state<number | null>(null);
  let pendingTimer: ReturnType<typeof setTimeout> | undefined;

  $effect(() => {
    void cell;
    blockedTap = false;
    tooBig = false;
    return dropPending;
  });

  function dropPending() {
    clearTimeout(pendingTimer);
    pending = null;
  }

  let rows = $state<HTMLElement>();
  $effect(() => {
    if (cell) rows?.querySelector(".turn")?.scrollIntoView({ block: "nearest" });
  });

  let lastTap = { key: -1, at: 0 };

  function tap(n: number) {
    // Toque duplo sem querer anotaria o mesmo número para o próximo jogador.
    const now = performance.now();
    const bounced = lastTap.key === n && now - lastTap.at < 300;
    lastTap = { key: n, at: now };
    if (!bounced) enter(n);
  }

  function enter(n: number) {
    dropPending();
    tooBig = false;
    if (!cell) return;
    if (n === forbidden) {
      blockedTap = true;
      return;
    }
    if (n !== value) {
      const fixed = value === undefined ? "" : ` (antes, ${value})`;
      const verb = cell.field === "bids" ? "apostou" : "fez";
      store.commit(`${target} ${verb} ${n}${fixed}`, setCell(game, cell, n), cell);
    }
    nav.pick(null);
  }

  function erase() {
    if (!cell) return;
    const what = cell.field === "bids" ? "Aposta" : "Vazas";
    store.commit(`${what} de ${target}: número apagado`, setCell(game, cell, null), cell);
    nav.pick(cell);
  }

  function chooseTrump(suit: Suit) {
    const next = round.trump === suit ? null : suit;
    store.commit(next ? `Trunfo: ${SUIT_NAMES[next]}` : "Trunfo apagado", setTrump(game, index, next));
  }

  function startTricks() {
    const first = order[0];
    if (first) nav.pick({ round: index, field: "tricks", playerId: first.id });
  }

  /** Próximo passo quando não há número a anotar. É o botão principal do painel. */
  function advance() {
    if (status === "playing") startTricks();
    else if (index !== current) nav.openRound(current);
    else if (isFinished(game)) nav.go("placar");
  }

  function typeDigit(digit: number) {
    if (!cell) return;
    const n = (pending ?? 0) * 10 + digit;
    dropPending();
    blockedTap = false;
    tooBig = n > round.hand;
    if (tooBig) return;
    if (n === 0 || n * 10 > round.hand) return enter(n);
    pending = n;
    pendingTimer = setTimeout(() => enter(n), 900);
  }

  function moveCell(players: number, field?: Field) {
    if (!cell) return;
    const at = order.findIndex((p) => p.id === cell.playerId) + players;
    const player = order[at];
    if (player) nav.pick({ round: index, field: field ?? cell.field, playerId: player.id });
  }

  function backspace() {
    if (pending !== null) dropPending();
    else if (cell && value !== undefined) erase();
    else nav.undo();
  }

  const TRUMP_KEYS: Record<string, Suit> = { e: "spades", c: "hearts", p: "clubs", o: "diamonds" };

  function onKey(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    const key = event.key.toLowerCase();
    const trump = TRUMP_KEYS[key];
    if (/^\d$/.test(key)) typeDigit(Number(key));
    else if (trump) chooseTrump(trump);
    else if (key === "backspace") backspace();
    else if (key === "escape") pending === null ? nav.pick(null) : dropPending();
    else if (key === "enter" && pending !== null) enter(pending);
    // Com um botão ou link em foco, Enter já é dele.
    else if (key === "enter" && !cell && !(event.target as Element).closest("button, a")) advance();
    else if (cell && key === "arrowup") moveCell(-1);
    else if (cell && key === "arrowdown") moveCell(1);
    else if (cell && key === "arrowleft") moveCell(0, "bids");
    else if (cell && key === "arrowright") moveCell(0, "tricks");
    else return;
    event.preventDefault();
  }

  const isPicked = (c: Cell) => cell?.field === c.field && cell.playerId === c.playerId;

  /** O que um número vale: na aposta, o prêmio se acertar. Nas vazas, os pontos que o jogador leva. */
  function worth(n: number): number | null {
    if (!cell) return null;
    if (cell.field === "bids") return points(n, n);
    const bid = round.bids[cell.playerId];
    return bid === undefined ? null : points(bid, n);
  }

  const balance = $derived.by(() => {
    const diff = total(round.bids) - round.hand;
    if (diff === 0) return "";
    return diff > 0 ? `: ${diff} a mais` : `: ${-diff} sem dono`;
  });
</script>

<svelte:window onkeydown={onKey} />

{#snippet slot(c: Cell, n: number | undefined, label: string)}
  <button class={["slot", { picked: isPicked(c), empty: n === undefined }]} onclick={() => nav.pick(c)}
    aria-pressed={isPicked(c)} aria-label="{label}: {n ?? 'vazio'}">
    {#key n}<span>{n ?? ""}</span>{/key}
  </button>
{/snippet}

<section class="round">
  <header>
    <button class="icon-btn" disabled={index === 0} onclick={() => nav.openRound(index - 1)} aria-label="Rodada anterior"><Icon name="left" /></button>
    <div class="title">
      <h1>{plural(round.hand, "carta")}</h1>
      <p>Rodada {index + 1} de {game.rounds.length}. {opener} abre.</p>
    </div>
    <button class="icon-btn" disabled={index === game.rounds.length - 1} onclick={() => nav.openRound(index + 1)} aria-label="Próxima rodada"><Icon name="right" /></button>
  </header>

  <div class="trump" role="group" aria-label="Trunfo da rodada">
    <span>Trunfo</span>
    {#each SUITS as suit (suit)}
      <button aria-pressed={round.trump === suit} aria-label={SUIT_NAMES[suit]} title={SUIT_NAMES[suit]} onclick={() => chooseTrump(suit)}>
        <SuitMark {suit} size={24} />
      </button>
    {/each}
  </div>

  {#if index !== current && status !== "done"}
    <button class="elsewhere" onclick={() => nav.openRound(current)}>
      <span>Você está vendo a rodada {index + 1}.</span> <strong>Ir para a {current + 1}</strong>
    </button>
  {/if}

  {#if status === "playing" && !cell}
    <ul class={["table", `of-${order.length === 4 ? 2 : order.length <= 6 ? 3 : 4}`]}>
      {#each order as player (player.id)}
        <li>
          <button onclick={() => nav.pick({ round: index, field: "bids", playerId: player.id })}
            aria-label="{player.name} apostou {round.bids[player.id]}. Corrigir">
            <BidCard bid={round.bids[player.id] ?? 0} suit={round.trump} />
            <span>{player.name}</span>
          </button>
        </li>
      {/each}
    </ul>
  {:else}
    <div class="rows" bind:this={rows}>
      <div class="row head" aria-hidden="true"><span></span><span>Aposta</span><span>Fez</span><span>Pontos</span></div>
      {#each order as player (player.id)}
        {const gained = $derived(roundPoints(round, player.id))}
        <div class={["row", { turn: cell?.playerId === player.id }]}>
          <div class="who"><strong>{player.name}</strong><span>{signed(score(game, player.id)).replace("+", "")} no total</span></div>
          {@render slot({ round: index, field: "bids", playerId: player.id }, round.bids[player.id], `Aposta de ${player.name}`)}
          {@render slot({ round: index, field: "tricks", playerId: player.id }, round.tricks[player.id], `Vazas de ${player.name}`)}
          <span class={["gain", { neg: (gained ?? 0) < 0 }]}>{gained === null ? "" : signed(gained)}</span>
        </div>
      {/each}
    </div>
  {/if}

  <div class="panel">
    {#if warning}<p class="warning" role="status"><Icon name="alert" size={20} /> {warning}</p>{/if}

    {#if cell}
      <div class="ask">
        <h2>{cell.field === "bids" ? `Quanto ${target} aposta?` : `Quantas vazas ${target} fez?`}</h2>
        {#if value !== undefined}
          <button class="btn quiet" onclick={erase}>Apagar</button>
        {:else if cell.field === "tricks" && !Object.keys(round.tricks).length}
          <button class="btn quiet" onclick={() => nav.pick(null)}>Ver apostas</button>
        {/if}
      </div>
      <p class={["hint", { blocked: blockedTap || tooBig }]} aria-live="polite">
        {#if blockedTap}
          Com {forbidden}, a soma fecharia em {round.hand}. Se outra aposta está errada, toque nela para corrigir.
        {:else if tooBig}
          A rodada só tem {plural(round.hand, "carta")}.
        {:else if pending !== null}
          Digitou {pending}. Complete o número ou tecle Enter.
        {:else if cell.field === "tricks"}
          Apostou {round.bids[cell.playerId] ?? "?"}. {left === 1 ? "Resta" : "Restam"} {plural(Math.max(left, 0), "vaza")}.
        {:else if forbidden !== null}
          Por último: não pode apostar {forbidden}.
        {:else}
          Apostas até agora: {total(round.bids)} em {plural(round.hand, "vaza")}.
        {/if}
      </p>
      <div class={["keys", { long: round.hand > 11 }]}>
        {#each { length: round.hand + 1 } as _, n (n)}
          {const gain = $derived(worth(n))}
          <button onclick={() => tap(n)} aria-pressed={value === n} aria-disabled={n === forbidden}
            class={{ typed: pending === n, over: cell.field === "tricks" && n > left, hit: cell.field === "tricks" && n === round.bids[cell.playerId] }}>
            <b>{n}</b>
            {#if gain !== null}<small class={{ neg: gain < 0 }}>{signed(gain)}</small>{/if}
          </button>
        {/each}
      </div>
    {:else if status === "playing"}
      <p class="hint">Apostaram {total(round.bids)} em {plural(round.hand, "vaza")}{balance}. Toque em uma carta para corrigir.</p>
      <button class="btn primary wide" onclick={advance}>Anotar as vazas</button>
    {:else if index !== current}
      <button class="btn primary wide" onclick={advance}>
        Ir para a rodada {current + 1}: {plural(roundAt(game, current).hand, "carta")}
      </button>
    {:else if isFinished(game)}
      <button class="btn primary wide" onclick={advance}>Ver o resultado</button>
    {/if}

    {#if store.past.length}
      <div class="last">
        <span aria-live="polite">{store.past.at(-1)?.label}</span>
        <button class="btn quiet" onclick={() => nav.undo()}><Icon name="undo" size={18} /> Desfazer</button>
      </div>
    {/if}
    <p class="shortcuts">
      <kbd>0</kbd> a <kbd>9</kbd> anotam, <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> trocam de campo,
      <kbd>Backspace</kbd> apaga, <kbd>Enter</kbd> avança.
      Trunfo: <kbd>E</kbd> <kbd>C</kbd> <kbd>P</kbd> <kbd>O</kbd>
    </p>
  </div>
</section>

<style>
  .round {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    height: calc(100dvh - 56px - env(safe-area-inset-top) - var(--tabbar));
    padding: 0.5rem 0 0;
  }
  header { display: flex; align-items: center; padding: 0 0.5rem; }
  .title { flex: 1; text-align: center; }
  h1 { font: 800 2rem/1 var(--cond); }
  .title p { font-size: 0.9375rem; line-height: 1.3; color: var(--ink-2); margin-top: 0.2rem; }

  .trump { display: flex; align-items: center; justify-content: center; gap: 0.375rem; }
  .trump span { font-size: 0.9375rem; color: var(--ink-2); margin-right: 0.375rem; }
  .trump button {
    display: grid;
    place-items: center;
    width: 52px;
    height: 44px;
    border-radius: var(--radius);
    border: 1.5px solid var(--line);
    background: var(--face);
    transition: background 0.15s, border-color 0.15s;
  }
  @media (hover: hover) { .trump button:hover { border-color: var(--blue); } }
  .trump button[aria-pressed="true"] { background: var(--yellow); border-color: var(--ink); }

  .elsewhere {
    margin: 0 1rem;
    min-height: 44px;
    padding: 0.4rem 0.75rem;
    border-radius: var(--radius);
    background: var(--yellow-soft);
    font-size: 0.9375rem;
  }
  .elsewhere strong { color: var(--blue); text-decoration: underline; text-underline-offset: 3px; }

  .rows { margin: 0 1rem; background: var(--face); border-radius: var(--radius); box-shadow: var(--lift); overflow: auto; overscroll-behavior: contain; }
  .row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 56px 56px 52px;
    align-items: center;
    gap: 0.375rem;
    padding: 0.25rem 0.75rem;
    border-top: 1px solid var(--line);
    transition: background 0.2s;
  }
  .row.head { border: 0; padding-block: 0.35rem 0.2rem; font-size: 0.8125rem; color: var(--ink-2); text-align: center; }
  .row.turn { background: var(--yellow-soft); }
  .who { display: grid; line-height: 1.2; }
  .who strong { font-size: 1.125rem; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .who span { font-size: 0.8125rem; color: var(--ink-2); }
  .slot {
    height: 44px;
    border: 1.5px solid var(--line);
    border-radius: 7px;
    background: var(--face);
    font: 800 1.5rem/1 var(--cond);
    transition: border-color 0.15s, background 0.15s;
  }
  @media (hover: hover) { .slot:hover { border-color: var(--blue); } }
  .slot.empty { border-style: dashed; background: none; }
  .slot.picked { border: 2.5px solid var(--blue); background: var(--face); }
  .slot span { display: inline-block; animation: drop 0.25s var(--ease); }
  @keyframes drop { from { transform: translateY(-40%) scale(1.25); opacity: 0.2; } }
  .gain { font: 800 1.375rem/1 var(--cond); text-align: right; }

  /* A carta encolhe com a altura da tela para as duas fileiras caberem sem rolar. */
  .table { --card: clamp(56px, calc((100dvh - 400px) / 2.36 - 36px), 132px); display: grid; grid-template-columns: repeat(2, minmax(0, var(--card))); justify-content: center; align-content: start; gap: 0.875rem; padding: 0.25rem 1rem; min-height: 0; overflow: auto; }
  .table.of-3 { grid-template-columns: repeat(3, minmax(0, var(--card))); }
  .table.of-4 { grid-template-columns: repeat(4, minmax(0, max(var(--card), 72px))); gap: 0.625rem; }
  .table.of-4 span { font-family: var(--cond); }
  .table button { width: 100%; transition: transform 0.2s var(--ease); }
  @media (hover: hover) { .table button:hover { transform: translateY(-3px); } }
  .table :global(svg) { filter: drop-shadow(0 3px 6px rgb(18 42 112 / 0.22)); }
  .table li { animation: deal 0.4s var(--ease) backwards; }
  .table li:nth-child(2) { animation-delay: 40ms; }
  .table li:nth-child(3) { animation-delay: 80ms; }
  .table li:nth-child(4) { animation-delay: 120ms; }
  .table li:nth-child(n + 5) { animation-delay: 160ms; }
  @keyframes deal { from { transform: translateY(40px) rotate(5deg); opacity: 0; } }
  .table span { display: block; margin-top: 0.35rem; font-weight: 700; line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  .panel {
    flex: none;
    margin-top: auto;
    padding: 0.75rem 1rem 0.375rem;
    background: var(--face);
    border-top: 1px solid var(--line);
    box-shadow: 0 -8px 20px -14px rgb(18 42 112 / 0.4);
  }
  .ask { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
  .ask .btn { margin-block: -0.6rem; flex: none; }
  h2 { font-size: 1.25rem; font-weight: 750; overflow-wrap: anywhere; }
  .hint { font-size: 0.9375rem; line-height: 1.35; color: var(--ink-2); margin: 0.15rem 0 0.6rem; }
  .hint.blocked { color: var(--red); font-weight: 600; }
  .warning {
    display: flex;
    gap: 0.5rem;
    margin-bottom: 0.6rem;
    padding: 0.5rem 0.7rem;
    border-radius: 7px;
    background: var(--red-soft);
    color: #8d0b21;
    font-size: 0.9375rem;
    font-weight: 600;
    line-height: 1.35;
  }
  .warning :global(svg) { flex: none; }

  .keys { display: grid; grid-template-columns: repeat(auto-fit, minmax(52px, 1fr)); gap: 0.375rem; }
  .keys.long { grid-template-columns: repeat(6, 1fr); }
  .keys button {
    display: grid;
    align-content: center;
    justify-items: center;
    height: 56px;
    border-radius: 8px;
    border: 1.5px solid var(--line);
    background: var(--face);
    transition: background 0.12s, transform 0.12s;
  }
  .keys.long button { height: 50px; }
  @media (hover: hover) { .keys button:hover { border-color: var(--blue); } }
  .keys button:active { transform: scale(0.94); background: var(--blue-soft); }
  .keys b { font: 800 1.5rem/1 var(--cond); }
  .keys small { font: 600 0.8125rem/1.2 var(--sans); color: var(--ink-2); }
  .keys small.neg { color: var(--red); }
  .keys .hit { background: var(--yellow-soft); border-color: #b48a0c; }
  .keys .over { border-style: dashed; background: none; }
  .keys button[aria-pressed="true"] { background: var(--blue); border-color: var(--blue); color: #fff; }
  .keys button[aria-pressed="true"] small { color: #fff; }
  .keys button[aria-disabled="true"] { background: var(--ground); color: var(--ink-2); }
  .keys button[aria-disabled="true"] b { text-decoration: line-through; text-decoration-thickness: 2px; text-decoration-color: var(--red); }

  .keys .typed { border-color: var(--blue); background: var(--blue-soft); }

  /* Só aparece onde costuma haver teclado. Os atalhos funcionam em qualquer aparelho. */
  .shortcuts { display: none; }
  kbd { padding: 0.05rem 0.35rem; border: 1px solid var(--line); border-radius: 4px; background: var(--ground); font: 650 0.8125rem var(--sans); color: var(--ink); }

  .wide { width: 100%; min-height: 54px; font-size: 1.125rem; }
  .last { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; font-size: 0.9375rem; color: var(--ink-2); margin-top: 0.25rem; }
  .last span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .last .btn { flex: none; min-height: 44px; margin-right: -0.6rem; }

  @media (min-width: 720px) {
    .round { max-width: 640px; width: 100%; margin: 0 auto; height: auto; padding: 1.5rem 1rem 2rem; gap: 1rem; }
    .rows { margin: 0; }
    .elsewhere { margin: 0; }
    h1 { font-size: 2.75rem; }
    .panel { margin: 0; border: 0; border-radius: var(--radius); box-shadow: var(--lift); padding: 1rem 1.25rem 0.5rem; }
    .table, .table.of-3, .table.of-4 { grid-template-columns: repeat(4, minmax(0, 132px)); overflow: visible; }
  }
  @media (min-width: 720px) and (hover: hover) {
    .shortcuts { display: block; margin: 0.5rem 0; padding-top: 0.75rem; border-top: 1px solid var(--line); font-size: 0.875rem; line-height: 1.9; color: var(--ink-2); }
  }
</style>
