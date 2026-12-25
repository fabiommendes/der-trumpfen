<script lang="ts">
  import { untrack } from "svelte";
  import type { Game } from "../lib/game";
  import { nav } from "../lib/nav.svelte";
  import { store } from "../lib/store.svelte";
  import PlayerList from "../ui/PlayerList.svelte";

  let { game }: { game: Game } = $props();
  let players = $state.raw(untrack(() => game.players));

  function save(event: SubmitEvent) {
    event.preventDefault();
    const named = players.map((p, i) => ({ ...p, name: p.name.trim() || `Jogador ${i + 1}` }));
    store.commit("Mesa corrigida", { ...game, players: named });
    nav.go("placar");
  }
</script>

<form onsubmit={save}>
  <h1>Corrigir a mesa</h1>
  <p>Mude nomes ou a ordem. Os pontos de cada um continuam com a pessoa.</p>
  <PlayerList bind:players fixed />
  <div class="actions">
    <button class="btn primary">Salvar</button>
    <button type="button" class="btn" onclick={() => nav.go("placar")}>Cancelar</button>
  </div>
</form>

<style>
  form { max-width: 560px; margin: 0 auto; padding: 1.5rem 1rem; }
  h1 { font-size: 1.75rem; font-weight: 750; }
  p { margin: 0.35rem 0 1rem; color: var(--ink-2); }
  form :global(li) { padding-left: 0.75rem; }
  .actions { display: flex; gap: 0.75rem; margin-top: 1.25rem; }
</style>
