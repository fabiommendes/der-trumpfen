<script lang="ts">
  import { nav, type View } from "./lib/nav.svelte";
  import { store } from "./lib/store.svelte";
  import Icon, { type IconName } from "./ui/Icon.svelte";
  import Board from "./views/Board.svelte";
  import Play from "./views/Play.svelte";
  import Rules from "./views/Rules.svelte";
  import Setup from "./views/Setup.svelte";
  import TableEdit from "./views/TableEdit.svelte";

  const tabs = $derived<{ view: View; label: string; icon: IconName }[]>(
    store.game
      ? [
          { view: "partida", label: "Partida", icon: "cards" },
          { view: "placar", label: "Placar", icon: "table" },
          { view: "regras", label: "Regras", icon: "book" },
        ]
      : [
          { view: "nova", label: "Nova partida", icon: "cards" },
          { view: "regras", label: "Regras", icon: "book" },
        ],
  );

  function onKey(event: KeyboardEvent) {
    // Dentro de um campo de texto, Ctrl+Z desfaz a digitação.
    if (!(event.ctrlKey || event.metaKey) || event.target instanceof HTMLInputElement) return;
    const key = event.key.toLowerCase();
    if (key === "z") event.shiftKey ? nav.redo() : nav.undo();
    else if (key === "y") nav.redo();
    else return;
    event.preventDefault();
  }
</script>

<svelte:window onkeydown={onKey} />

<header class="bar lattice on-blue">
  <div class="inner">
    <a class="brand" href={store.game ? "#/partida" : "#/nova"}>Der Trumpfen</a>
    <nav aria-label="Principal">
      {#each tabs as tab (tab.view)}
        <a href="#/{tab.view}" aria-current={nav.view === tab.view ? "page" : undefined}>
          <Icon name={tab.icon} />{tab.label}
        </a>
      {/each}
    </nav>
    <div class="history">
      <button class="icon-btn" disabled={!store.past.length} onclick={() => nav.undo()}
        aria-label="Desfazer" title={store.past.at(-1)?.label}><Icon name="undo" /></button>
      <button class="icon-btn" disabled={!store.future.length} onclick={() => nav.redo()}
        aria-label="Refazer" title={store.future.at(-1)?.label}><Icon name="redo" /></button>
    </div>
  </div>
</header>

{#if store.saveFailed}
  <p class="save-failed" role="alert">
    O navegador não deixou salvar a partida. Não feche esta aba, e anote o placar em outro lugar.
  </p>
{/if}

<main class={nav.view}>
  {#if nav.view === "regras"}
    <Rules />
  {:else if nav.view === "nova" || !store.game}
    <Setup />
  {:else if nav.view === "mesa"}
    <TableEdit game={store.game} />
  {:else if nav.view === "placar"}
    <Board game={store.game} />
  {:else}
    <Play game={store.game} />
    <div class="beside"><Board game={store.game} /></div>
  {/if}
</main>

<style>
  .bar { position: sticky; top: 0; z-index: 10; color: #fff; padding-top: env(safe-area-inset-top); }
  .inner { display: flex; align-items: center; gap: 1rem; max-width: 1240px; height: 56px; margin: auto; padding: 0 0.5rem 0 1rem; }
  .brand {
    font: 600 1.75rem/1 var(--gothic);
    color: #fff;
    text-decoration: none;
    margin-right: auto;
    padding: 0.4rem 0;
  }
  .history { display: flex; background: var(--blue-deep); border-radius: var(--radius); }
  nav a { display: flex; align-items: center; font-weight: 650; text-decoration: none; }

  .save-failed { background: var(--red); color: #fff; padding: 0.7rem 1rem; text-align: center; font-weight: 600; }

  main { max-width: 1240px; margin: 0 auto; padding-bottom: var(--tabbar); }
  main.regras, main.nova { max-width: none; }
  .beside { display: none; }

  @media (max-width: 719px) {
    :global(:root) { --tabbar: calc(60px + env(safe-area-inset-bottom)); }
    nav {
      position: fixed;
      inset: auto 0 0;
      display: flex;
      height: var(--tabbar);
      padding-bottom: env(safe-area-inset-bottom);
      background: var(--face);
      border-top: 1px solid var(--line);
    }
    nav a { flex: 1; flex-direction: column; justify-content: center; font-size: 0.875rem; line-height: 1.25; color: var(--ink-2); }
    nav a[aria-current] { color: var(--blue); background: var(--blue-soft); }
    nav a:focus-visible { outline-color: var(--blue); outline-offset: -3px; }
  }
  @media (min-width: 720px) {
    .inner { height: 64px; padding-inline: 1.5rem; }
    .brand { font-size: 2rem; }
    nav { display: flex; gap: 0.25rem; background: var(--blue-deep); border-radius: var(--radius); }
    nav a { gap: 0.5rem; height: 44px; padding: 0 1rem; border-radius: var(--radius); color: #fff; }
    @media (hover: hover) { nav a:hover { background: rgb(255 255 255 / 0.14); } }
    nav a[aria-current] { background: #fff; color: var(--blue); }
  }
  @media (min-width: 1000px) {
    main.partida { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: start; }
    .beside { display: block; }
  }
</style>
