<script lang="ts">
  import { createGame, handSequence, maxHand, plural, type Player } from "../lib/game";
  import { nav } from "../lib/nav.svelte";
  import { store } from "../lib/store.svelte";
  import Icon from "../ui/Icon.svelte";
  import PlayerList from "../ui/PlayerList.svelte";
  import Fan from "../ui/Fan.svelte";
  import Staircase from "../ui/Staircase.svelte";

  const blank = (): Player[] => ["1", "2", "3", "4"].map((id) => ({ id, name: "" }));
  let players = $state.raw<Player[]>(store.game?.players ?? blank());
  /** Mão inicial escolhida. Null acompanha o máximo da mesa. */
  let chosen = $state<number | null>(null);

  const max = $derived(maxHand(players.length));
  const top = $derived(Math.min(chosen ?? max, max));
  const hands = $derived(handSequence(top));

  function step(by: number) {
    const next = top + by;
    chosen = next >= max ? null : next;
  }

  function start(event: SubmitEvent) {
    event.preventDefault();
    const named = players.map((p, i) => ({ ...p, name: p.name.trim() || `Jogador ${i + 1}` }));
    store.commit("Nova partida", createGame(named, top));
    nav.openRound(0);
    nav.go("partida");
  }
</script>

<div class="setup">
  <section class="cover lattice on-blue">
    <h1>Der Trumpfen</h1>
    <p>Aposte quantas vazas vai fazer. Acerte em cheio.</p>
    <div class="cards"><Fan /></div>
  </section>

  <form onsubmit={start}>
    {#if store.game}
      <button type="button" class="btn back" onclick={() => nav.go("partida")}>
        <Icon name="left" size={18} /> Voltar à partida em andamento
      </button>
    {/if}

    <section>
      <h2>Quem joga</h2>
      <p>Na ordem da mesa. O primeiro abre as apostas da primeira rodada.</p>
      <PlayerList bind:players />
    </section>

    <section>
      <div class="split">
        <div>
          <h2 id="top-label">Cartas na primeira rodada</h2>
          <p>{top === max ? `O máximo para ${players.length} jogadores.` : `O máximo seria ${max}.`}</p>
        </div>
        <div class="stepper" role="group" aria-labelledby="top-label">
          <button type="button" class="icon-btn" disabled={top <= 1} onclick={() => step(-1)} aria-label="Menos cartas"><Icon name="minus" /></button>
          <output aria-live="polite">{top}</output>
          <button type="button" class="icon-btn" disabled={top >= max} onclick={() => step(1)} aria-label="Mais cartas"><Icon name="plus" /></button>
        </div>
      </div>
      <Staircase {hands} />
    </section>

    <button class="btn primary go">Começar: {plural(hands.length, "rodada")}</button>
    {#if store.game}<p class="note">A partida atual sai da tela, mas o botão Desfazer a traz de volta.</p>{/if}
  </form>
</div>

<style>
  .cover { position: relative; overflow: hidden; color: #fff; padding: 1.5rem 1rem 0; text-align: center; }
  h1 { font: 600 clamp(3.25rem, 15vw, 6rem) / 0.9 var(--gothic); }
  .cover p { margin-top: 0.6rem; font-size: 1.125rem; font-weight: 550; }
  .cards { --card: 112px; height: 128px; margin-top: 1.25rem; }

  form { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2rem; padding: 1.5rem 1rem 2rem; background: var(--face); }
  h2 { font-size: 1.375rem; font-weight: 750; }
  form p { color: var(--ink-2); }
  .back { justify-self: start; }
  .split { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1.25rem; }
  .stepper { display: flex; align-items: center; border: 1.5px solid var(--line); border-radius: var(--radius); }
  output { min-width: 2ch; text-align: center; font: 800 1.75rem/1 var(--cond); }
  .go { min-height: 56px; font-size: 1.1875rem; }
  .note { margin-top: -1.25rem; font-size: 0.9375rem; color: var(--ink-2); text-align: center; }

  @media (min-width: 900px) {
    .setup { display: grid; grid-template-columns: 1.1fr 1fr; min-height: calc(100dvh - 64px); }
    .cover { display: grid; align-content: center; padding: 2rem; }
    .cover p { font-size: 1.375rem; }
    .cards { --card: 200px; height: 370px; margin-top: 3rem; }
    form { align-content: center; padding: 2.5rem clamp(2rem, 5vw, 5rem); }
  }
</style>
