<script lang="ts" module>
  export type Rank = "A" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "J" | "Q" | "K";

  const [L, C, R] = [33, 50, 67];
  const sides = (...ys: number[]) => ys.flatMap((y): [number, number][] => [[L, y], [R, y]]);
  /** Posição dos naipes: coluna e altura de 0 a 1, como em um baralho impresso. */
  const PIPS: Partial<Record<Rank, [number, number][]>> = {
    "2": [[C, 0], [C, 1]],
    "3": [[C, 0], [C, 0.5], [C, 1]],
    "4": sides(0, 1),
    "5": [...sides(0, 1), [C, 0.5]],
    "6": sides(0, 0.5, 1),
    "7": [...sides(0, 0.5, 1), [C, 0.25]],
    "8": [...sides(0, 0.5, 1), [C, 0.25], [C, 0.75]],
    "9": [...sides(0, 1 / 3, 2 / 3, 1), [C, 0.5]],
    "10": [...sides(0, 1 / 3, 2 / 3, 1), [C, 1 / 6], [C, 5 / 6]],
  };

  /** Coroa do rei, coroa da dama e gorro com pena do valete, em uma caixa de 100 x 70. */
  const HEADGEAR: Partial<Record<Rank, string>> = {
    K: "M12 56 4 16 28 34 50 2 72 34 96 16 88 56ZM12 61H88V70H12Z",
    Q: "M14 56C12 44 9 34 4 24A7 7 0 1 1 12 21C18 30 24 35 30 36C36 32 42 24 46 14A7.5 7.5 0 1 1 54 14C58 24 64 32 70 36C76 35 82 30 88 21A7 7 0 1 1 96 24C91 34 88 44 86 56ZM14 61H86V70H14Z",
    J: "M10 56C6 34 26 22 52 24C54 10 70 0 96 2C92 16 82 24 68 27C84 32 92 42 90 56ZM10 61H90V70H10Z",
  };
</script>

<script lang="ts">
  import { SUIT_NAMES, type Suit } from "../lib/game";
  import { SUIT_PATHS, suitColor } from "./suits";

  let { rank, suit }: { rank: Rank; suit: Suit } = $props();
  const path = $derived(SUIT_PATHS[suit]);
  const pips = $derived(PIPS[rank] ?? []);
</script>

{#snippet mark(x: number, y: number, size: number, flip = false)}
  <path d={path} transform="translate({x} {y}) scale({(flip ? -size : size) / 100}) translate(-50 -50)" />
{/snippet}

{#snippet corner()}
  <text x="13" y="24" class={["rank", { ten: rank === "10" }]}>{rank}</text>
  {@render mark(13, 34, 13)}
{/snippet}

<svg class="card" viewBox="0 0 100 140" role="img" aria-label="{rank} de {SUIT_NAMES[suit]}" fill={suitColor(suit)}>
  <rect x="0.75" y="0.75" width="98.5" height="138.5" rx="8" class="stock" />
  {@render corner()}
  <g transform="rotate(180 50 70)">{@render corner()}</g>
  {#if rank === "A"}
    {@render mark(50, 70, 44)}
  {:else if pips.length}
    {#each pips as [x, t]}{@render mark(x, 27 + t * 86, 19, t > 0.5)}{/each}
  {:else}
    <rect x="25" y="17" width="50" height="106" rx="3" class="frame" stroke={suitColor(suit)} />
    <path d={HEADGEAR[rank]} transform="translate(33 41) scale(0.34)" />
    {@render mark(50, 86, 32)}
  {/if}
</svg>

<style>
  .card { display: block; width: 100%; height: auto; border-radius: 8%/6%; }
  .stock { fill: #fff; stroke: var(--line); stroke-width: 1.5; }
  .frame { fill: none; stroke-width: 1.2; }
  text { text-anchor: middle; }
  .rank { font: 750 23px var(--cond); }
  .ten { letter-spacing: -1.500px; }
</style>
