<script lang="ts">
  import { flip } from "svelte/animate";
  import {
    currentRound, isFinished, plural, roundAt, roundPoints, roundWarning, signed, standings,
    type Game,
  } from "../lib/game";
  import { nav } from "../lib/nav.svelte";
  import Icon from "../ui/Icon.svelte";
  import SuitMark from "../ui/SuitMark.svelte";

  let { game }: { game: Game } = $props();

  const ranking = $derived(standings(game));
  const current = $derived(currentRound(game));
  const finished = $derived(isFinished(game));
  const started = $derived(game.rounds.some((r) => Object.keys(r.tricks).length > 0));
  const winners = $derived(ranking.filter((s) => s.place === 1).map((s) => s.player.name));
  /** Da mais recente para a mais antiga: a que se confere mais fica no topo. */
  const played = $derived(
    game.rounds.map((round, index) => ({ round, index }))
      .filter(({ round, index }) => index <= current || Object.keys(round.bids).length > 0)
      .reverse(),
  );
  const remaining = $derived(game.rounds.length - current - 1);
  const number = (n: number) => signed(n).replace("+", "");

  function open(index: number, playerId: string) {
    const bid = roundAt(game, index).bids[playerId];
    nav.pick({ round: index, field: bid === undefined ? "bids" : "tricks", playerId });
    nav.go("partida");
  }
</script>

<section class="board">
  {#if finished}
    <div class="winner lattice">
      <h1 class={{ long: winners.length > 2 }}>{new Intl.ListFormat("pt-BR").format(winners)}</h1>
      <p>{winners.length > 1 ? "dividem a vitória" : "venceu"} com {plural(ranking[0]?.score ?? 0, "ponto")}</p>
    </div>
  {:else}
    <h1>Placar</h1>
  {/if}

  <ol class="ranking">
    {#each ranking as { player, score, hits, place } (player.id)}
      <li class={{ first: started && place === 1 }} animate:flip={{ duration: 450 }}>
        <span class="place">{started ? `${place}º` : ""}</span>
        <span class="name">{player.name}</span>
        <span class="hits">{plural(hits, "acerto")}</span>
        <span class={["score", { neg: score < 0 }]}>{number(score)}</span>
      </li>
    {/each}
  </ol>

  <h2>Rodada a rodada</h2>
  <p class="how">Pontos e, embaixo, quantas vazas fez de quantas apostou. Toque para corrigir.</p>
  <div class="scroll">
    <table>
      <thead>
        <tr>
          <th scope="col"><span class="sr">Cartas</span></th>
          {#each game.players as player (player.id)}<th scope="col"><span>{player.name}</span></th>{/each}
        </tr>
      </thead>
      <tbody>
        {#each played as { round, index } (index)}
          {const warning = $derived(roundWarning(game, index))}
          <tr class={{ now: index === current && !finished }}>
            <th scope="row">
              <button onclick={() => { nav.openRound(index); nav.go("partida"); }}
                aria-label="Abrir rodada {index + 1}, {plural(round.hand, 'carta')}{warning ? `. ${warning}` : ''}">
                {round.hand}
                {#if warning}<span class="neg"><Icon name="alert" size={16} /></span>
                {:else if round.trump}<SuitMark suit={round.trump} size={14} />{/if}
              </button>
            </th>
            {#each game.players as player (player.id)}
              {const gained = $derived(roundPoints(round, player.id))}
              {const bid = $derived(round.bids[player.id])}
              <td>
                <button onclick={() => open(index, player.id)} aria-label="Corrigir {player.name}, rodada {index + 1}">
                  <b class={{ neg: (gained ?? 0) < 0 }}>{gained === null ? "·" : signed(gained)}</b>
                  <small>{bid === undefined ? "" : gained === null ? `aposta ${bid}` : `${round.tricks[player.id]} de ${bid}`}</small>
                </button>
              </td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  {#if remaining > 0}<p class="how">{remaining === 1 ? "Falta" : "Faltam"} {plural(remaining, "rodada")} depois desta.</p>{/if}

  <div class="actions">
    <button class="btn" onclick={() => nav.go("mesa")}>Corrigir nomes ou ordem</button>
    <button class="btn" onclick={() => nav.go("nova")}>Nova partida</button>
  </div>
</section>

<style>
  .board { max-width: 860px; margin: 0 auto; padding: 1.25rem 1rem 2rem; }
  h1 { font: 800 2rem/1 var(--cond); }
  h2 { font-size: 1.25rem; font-weight: 750; margin-top: 2rem; }
  .how { color: var(--ink-2); font-size: 0.9375rem; margin: 0.2rem 0 0.75rem; }

  .winner { color: #fff; text-align: center; border-radius: var(--radius); padding: 2rem 1rem; }
  .winner h1 { font: 600 clamp(2.75rem, 12vw, 4.5rem) / 1 var(--gothic); overflow-wrap: anywhere; }
  .winner h1.long { font-size: 2.25rem; }
  .winner p { font-size: 1.1875rem; font-weight: 600; margin-top: 0.4rem; }

  .ranking { margin-top: 0.875rem; background: var(--face); border-radius: var(--radius); box-shadow: var(--lift); overflow: hidden; }
  .ranking li {
    display: grid;
    grid-template-columns: 1.75rem minmax(0, 1fr) auto 3.25rem;
    align-items: baseline;
    gap: 0.5rem;
    padding: 0.4rem 1rem;
    background: var(--face);
  }
  .ranking li + li { border-top: 1px solid var(--line); }
  .ranking .first { background: var(--yellow); }
  .place { font: 700 1.125rem var(--cond); }
  .name { font-size: 1.1875rem; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .hits { font-size: 0.875rem; color: var(--ink-2); }
  .first .hits { color: var(--ink); }
  .score { font: 800 1.875rem/1.1 var(--cond); text-align: right; }

  .scroll { overflow-x: auto; background: var(--face); border-radius: var(--radius); box-shadow: var(--lift); }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  thead th { padding: 0.5rem 2px; font-size: 0.875rem; font-weight: 650; }
  thead th span:not(.sr) { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  tr > :first-child { width: 48px; background: var(--blue-soft); }
  tbody tr { border-top: 1px solid var(--line); }
  .now { background: var(--yellow-soft); }
  td, tbody th { padding: 0; }
  tbody button { display: grid; place-content: center; justify-items: center; width: 100%; height: 50px; transition: background 0.15s; }
  @media (hover: hover) { tbody button:hover { background: var(--blue-soft); } }
  tbody button:focus-visible { outline-offset: -3px; }
  tbody th button { font: 800 1.25rem/1.1 var(--cond); }
  td b { font: 800 1.25rem/1.1 var(--cond); }
  td small { font-size: 0.75rem; line-height: 1.2; color: var(--ink-2); white-space: nowrap; }

  .actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 2rem; }
  @media (max-width: 480px) { td small { font-family: var(--cond); font-size: 0.8125rem; } }
</style>
