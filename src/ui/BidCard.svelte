<!-- Uma aposta em forma de carta: número grande para ler de longe, um naipe por vaza. -->
<script lang="ts">
  import type { Suit } from "../lib/game";
  import { SUIT_PATHS, suitColor } from "./suits";

  let { bid, suit }: { bid: number; suit: Suit | null } = $props();
  /** Sem trunfo anotado, bolinhas: um naipe aqui seria lido como o trunfo. */
  const DOT = "M50 14A36 36 0 1 1 50 86A36 36 0 1 1 50 14Z";
  const path = $derived(suit ? SUIT_PATHS[suit] : DOT);
  const perRow = $derived(bid <= 5 ? 5 : bid <= 12 ? 6 : 9);
  const step = $derived(84 / perRow);
</script>

<svg class="card" viewBox="0 0 100 118" aria-hidden="true" fill={suit ? suitColor(suit) : "var(--blue)"}>
  <rect x="0.75" y="0.75" width="98.5" height="116.5" rx="8" class="stock" />
  <text x="50" y="72">{bid}</text>
  {#each { length: bid } as _, i}
    {const row = $derived(Math.floor(i / perRow))}
    {const inRow = $derived(Math.min(perRow, bid - row * perRow))}
    <path d={path}
      transform="translate({50 + ((i % perRow) - (inRow - 1) / 2) * step - step * 0.44} {(bid > perRow ? 84 : 89) + row * (step + 1)}) scale({(step * 0.88) / 100})" />
  {/each}
</svg>

<style>
  .card { display: block; width: 100%; height: auto; }
  .stock { fill: #fff; stroke: var(--line); stroke-width: 1.5; }
  text { font: 800 76px var(--cond); text-anchor: middle; }
</style>
