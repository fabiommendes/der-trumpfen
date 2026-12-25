<script lang="ts">
  import { tick } from "svelte";
  import { flip } from "svelte/animate";
  import { MAX_PLAYERS, MIN_PLAYERS, type Player } from "../lib/game";
  import Icon from "./Icon.svelte";

  /** `fixed`: a partida já começou, então ninguém entra nem sai. */
  let { players = $bindable(), fixed = false }: { players: Player[]; fixed?: boolean } = $props();

  let list: HTMLOListElement;
  let removed = $state.raw<{ player: Player; index: number } | null>(null);

  const repeated = $derived.by(() => {
    const names = players.map((p) => p.name.trim().toLowerCase()).filter(Boolean);
    return names.some((n, i) => names.indexOf(n) !== i);
  });

  async function focus(index: number) {
    await tick();
    list.querySelectorAll("input")[index]?.focus();
  }

  function rename(index: number, name: string) {
    players = players.map((p, i) => (i === index ? { ...p, name } : p));
  }

  function move(index: number, by: number) {
    const next = [...players];
    next.splice(index + by, 0, ...next.splice(index, 1));
    players = next;
  }

  function add() {
    const id = String(1 + Math.max(0, ...players.map((p) => Number(p.id)), Number(removed?.player.id ?? 0)));
    players = [...players, { id, name: "" }];
    focus(players.length - 1);
  }

  function remove(index: number) {
    const player = players[index];
    if (!player) return;
    removed = { player, index };
    players = players.filter((_, i) => i !== index);
  }

  function restore() {
    if (!removed) return;
    players = players.toSpliced(removed.index, 0, removed.player);
    removed = null;
  }

  function onEnter(event: KeyboardEvent, index: number) {
    if (event.key !== "Enter" || event.isComposing) return;
    event.preventDefault();
    if (index < players.length - 1) focus(index + 1);
    else if (!fixed && players.length < MAX_PLAYERS) add();
  }
</script>

<ol bind:this={list}>
  {#each players as player, i (player.id)}
    <li animate:flip={{ duration: 220 }}>
      <span class="seat">{i + 1}</span>
      <input value={player.name} oninput={(e) => rename(i, e.currentTarget.value)} onkeydown={(e) => onEnter(e, i)}
        placeholder="Jogador {i + 1}" aria-label="Nome do jogador {i + 1}" maxlength="20" autocomplete="off"
        autocapitalize="words" enterkeyhint="next" />
      <button type="button" class="icon-btn" disabled={i === 0} onclick={() => move(i, -1)}
        aria-label="Subir {player.name || `jogador ${i + 1}`}"><Icon name="up" size={20} /></button>
      <button type="button" class="icon-btn" disabled={i === players.length - 1} onclick={() => move(i, 1)}
        aria-label="Descer {player.name || `jogador ${i + 1}`}"><Icon name="down" size={20} /></button>
      {#if !fixed}
        <button type="button" class="icon-btn" disabled={players.length <= MIN_PLAYERS} onclick={() => remove(i)}
          aria-label="Tirar {player.name || `jogador ${i + 1}`}"><Icon name="close" size={20} /></button>
      {/if}
    </li>
  {/each}
</ol>

{#if repeated}<p class="hint" role="status">Há nomes repetidos. Mude um deles para não confundir o placar.</p>{/if}

{#if !fixed}
  <div class="actions">
    {#if players.length < MAX_PLAYERS}
      <button type="button" class="btn quiet" onclick={add}><Icon name="plus" size={18} /> Adicionar jogador</button>
      {#if removed}
        <button type="button" class="btn quiet" onclick={restore}>
          <Icon name="undo" size={18} /> Devolver {removed.player.name || "jogador"}
        </button>
      {/if}
    {:else}
      <p class="hint">A mesa está cheia: {MAX_PLAYERS} é o máximo.</p>
    {/if}
  </div>
{/if}

<style>
  li {
    display: flex;
    align-items: center;
    border-bottom: 1px solid var(--line);
    background: var(--face);
  }
  .seat { width: 1.75rem; font: 700 1.125rem var(--cond); color: var(--ink-2); }
  input {
    flex: 1;
    min-width: 0;
    height: 52px;
    border: 0;
    background: none;
    font-size: 1.1875rem;
    font-weight: 600;
    caret-color: var(--blue);
  }
  input::placeholder { color: #66709a; font-weight: 400; }
  input:focus { outline: none; }
  li:focus-within { border-bottom-color: var(--blue); box-shadow: 0 1px 0 var(--blue); }
  .icon-btn { width: 40px; color: var(--ink-2); }
  .actions { display: flex; flex-wrap: wrap; gap: 0.25rem; margin: 0.5rem 0 0 -0.6rem; }
  .hint { margin-top: 0.6rem; font-size: 0.9375rem; color: var(--ink-2); }
  .actions .hint { margin-left: 0.6rem; }
</style>
