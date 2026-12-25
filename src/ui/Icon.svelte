<script lang="ts" module>
  const PATHS = {
    undo: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
    redo: "m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3",
    left: "m15 5-7 7 7 7",
    right: "m9 5 7 7-7 7",
    up: "m5 15 7-7 7 7",
    down: "m5 9 7 7 7-7",
    close: "M6 6l12 12M18 6 6 18",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    alert: "M12 8v5M12 16.5v.5M10.3 4 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 4a2 2 0 0 0-3.4 0Z",
    cards: "M9 4h9a1.5 1.5 0 0 1 1.5 1.5v12A1.5 1.5 0 0 1 18 19H9a1.5 1.5 0 0 1-1.5-1.5v-12A1.5 1.5 0 0 1 9 4ZM4.5 7v12.500A2 2 0 0 0 6.5 21.500H15",
    table: "M4 5h16v14H4zM4 10h16M10 10v9M15 10v9",
    book: "M12 6.500C10 5 7 4.5 3.5 5v13.500c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.500V5C17 4.5 14 5 12 6.500ZM12 6.500V20",
  };
  export type IconName = keyof typeof PATHS;
</script>

<script lang="ts">
  let { name, size = 22 }: { name: IconName; size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d={PATHS[name]} />
</svg>
