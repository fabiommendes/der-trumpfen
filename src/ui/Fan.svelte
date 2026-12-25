<script lang="ts">
  import PlayingCard from "./PlayingCard.svelte";
</script>

<div class="fan" aria-hidden="true">
  <div><PlayingCard rank="7" suit="clubs" /></div>
  <div><PlayingCard rank="K" suit="hearts" /></div>
  <div><PlayingCard rank="A" suit="spades" /></div>
  <div><PlayingCard rank="J" suit="diamonds" /></div>
  <div><PlayingCard rank="10" suit="spades" /></div>
</div>

<style>
  /* Quem usa define --card (largura da carta) e a altura visível. */
  .fan { position: relative; height: 100%; }
  .fan div {
    position: absolute;
    left: calc(50% - var(--card) / 2);
    width: var(--card);
    transform-origin: 50% 210%;
    transform: rotate(var(--turn));
    filter: drop-shadow(0 4px 8px rgb(10 20 60 / 0.35));
    animation: open 0.7s var(--ease) both;
  }
  .fan div:nth-child(1) { --turn: -26deg; }
  .fan div:nth-child(2) { --turn: -13deg; }
  .fan div:nth-child(3) { --turn: 0deg; }
  .fan div:nth-child(4) { --turn: 13deg; }
  .fan div:nth-child(5) { --turn: 26deg; }
  @keyframes open { from { transform: rotate(0deg); } }
</style>
