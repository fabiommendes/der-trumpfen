<script lang="ts">
  import type { Suit } from "../lib/game";
  import { SUIT_PATHS, suitColor } from "./suits";

  let { suit, size = 20 }: { suit: Suit; size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
  <path d={SUIT_PATHS[suit]} fill={suitColor(suit)} />
</svg>
