<!-- As mãos da partida em barras: desce até 1 carta e sobe de novo. -->
<script lang="ts">
  let { hands }: { hands: number[] } = $props();
  const top = $derived(Math.max(...hands));
</script>

<div class="stairs" role="img" aria-label="Cartas por rodada: {hands.join(', ')}">
  {#each hands as hand, i (i)}
    <span class="bar" style:height="{(hand / top) * 100}%"></span>
  {/each}
</div>
<div class="ends" aria-hidden="true">
  <span>{plural(top)}</span><span>1 carta, duas vezes</span><span>{plural(top)}</span>
</div>

<script lang="ts" module>
  const plural = (n: number) => `${n} carta${n === 1 ? "" : "s"}`;
</script>

<style>
  .stairs { display: flex; align-items: flex-end; gap: 3px; height: 84px; }
  .bar {
    flex: 1;
    min-height: 4px;
    border-radius: 3px 3px 0 0;
    background: var(--blue);
    transition: height 0.35s var(--ease);
  }
  .ends {
    display: flex;
    justify-content: space-between;
    border-top: 1.5px solid var(--ink);
    padding-top: 0.3rem;
    font-size: 0.875rem;
    color: var(--ink-2);
  }
</style>
