<script lang="ts">
  import {
    handSequence,
    maxHand,
    plural,
    points,
    signed,
    SUIT_NAMES,
    SUITS,
    type Suit,
  } from "../lib/game";
  import BidCard from "../ui/BidCard.svelte";
  import Fan from "../ui/Fan.svelte";
  import PlayingCard, { type Rank } from "../ui/PlayingCard.svelte";
  import Staircase from "../ui/Staircase.svelte";
  import SuitMark from "../ui/SuitMark.svelte";

  interface Card {
    rank: Rank;
    suit: Suit;
  }

  let playerCount = $state(4);
  const hands = $derived(handSequence(maxHand(playerCount)));

  const HAND = 5;
  const OTHERS = [
    { name: "Ana", bid: 2 },
    { name: "Bia", bid: 1 },
    { name: "Caio", bid: 1 },
  ];
  const sum = OTHERS.reduce((s, o) => s + o.bid, 0);
  let lastBid = $state<number | null>(null);

  const MY_HAND: Card[] = [
    { rank: "A", suit: "spades" },
    { rank: "8", suit: "spades" },
    { rank: "K", suit: "hearts" },
    { rank: "3", suit: "hearts" },
    { rank: "5", suit: "diamonds" },
  ];
  let led = $state<Suit>("hearts");
  const hasLed = $derived(MY_HAND.some((c) => c.suit === led));

  const SEATS = ["Ana", "Bia", "Caio", "Davi"];
  const TRICKS: { trump: Suit; cards: Card[]; winner: number; why: string }[] =
    [
      {
        trump: "hearts",
        cards: [
          { rank: "9", suit: "spades" },
          { rank: "K", suit: "spades" },
          { rank: "4", suit: "spades" },
          { rank: "J", suit: "spades" },
        ],
        winner: 1,
        why: "Ninguém jogou trunfo, então vale a maior carta do naipe que abriu a vaza.",
      },
      {
        trump: "hearts",
        cards: [
          { rank: "Q", suit: "clubs" },
          { rank: "A", suit: "clubs" },
          { rank: "2", suit: "hearts" },
          { rank: "10", suit: "clubs" },
        ],
        winner: 2,
        why: "Copas é trunfo. Até o 2 de trunfo ganha do Ás de outro naipe.",
      },
      {
        trump: "diamonds",
        cards: [
          { rank: "7", suit: "spades" },
          { rank: "A", suit: "hearts" },
          { rank: "10", suit: "spades" },
          { rank: "K", suit: "clubs" },
        ],
        winner: 2,
        why: "A vaza abriu com espadas. O Ás e o Rei são de outros naipes e não são trunfo, então não valem nada aqui.",
      },
    ];
  let trickIndex = $state(0);
  let guess = $state<number | null>(null);
  const trick = $derived(TRICKS[trickIndex]!);

  function openTrick(i: number) {
    trickIndex = i;
    guess = null;
  }

  const SCALE = [0, 1, 2, 3, 4, 5];
</script>

<article>
  <header class="lattice">
    <div class="wrap">
      <p>
        Der Trumpfen <em>também conhecido como foda-se</em> é um jogo de vazas. O objetivo
        em cada rodada é ganhar o número de vazas que você apostou.
      </p>
      <div class="cards"><Fan /></div>
    </div>
  </header>

  <section class="wrap">
    <div class="text">
      <h2>Preparação</h2>
      <p>
        De 3 a 8 jogadores, com um baralho comum de 52 cartas, sem curingas.
      </p>
      <p>
        A primeira rodada usa a maior mão possível, distribuindo as cartas
        igualmente entre os jogadores com uma reservada para o trunfo. Cada
        rodada seguinte tem uma carta a menos, até chegar a 1. Depois a mão
        volta a crescer até o máximo.
      </p>
    </div>
    <div class="demo">
      <div class="seg" role="group" aria-label="Número de jogadores">
        {#each [3, 4, 5, 6, 7, 8] as n (n)}
          <button
            aria-pressed={playerCount === n}
            onclick={() => (playerCount = n)}
          >
            {n}
          </button>
        {/each}
      </div>
      <p class="caption">
        {playerCount} jogadores: até {maxHand(playerCount)} cartas, {hands.length}
        rodadas
      </p>
      <Staircase {hands} />
    </div>
  </section>

  <section class="wrap">
    <div class="text">
      <h2>O trunfo</h2>
      <p>
        Depois de distribuir, abra a primeira carta do monte. O naipe dela é o
        trunfo da rodada e vence os outros.
      </p>
      <p>
        Dentro de um naipe, o Ás é a maior carta. Depois vêm K, Q, J, 10 e assim
        por diante até o 2.
      </p>
    </div>
    <div class="demo stock">
      <div
        class="back lattice"
        role="img"
        aria-label="Monte virado para baixo"
      ></div>
      <div class="turned"><PlayingCard rank="6" suit="diamonds" /></div>
      <p class="caption">Trunfo: Ouros</p>
    </div>
  </section>

  <section class="wrap">
    <div class="text">
      <h2>As apostas</h2>
      <p>
        Um jogador abre e diz quantas vazas pretende ganhar. Os outros seguem na
        ordem da mesa. Na rodada seguinte, quem abre é a próxima pessoa.
      </p>
      <p>
        O último jogador não pode fazer uma aposta em que a soma das apostas
        seja igual ao número de cartas.
      </p>
    </div>
    <div class="demo">
      <p class="caption">
        {HAND} cartas na mão e você é o último. Quanto pode apostar?
      </p>
      <ul class="bids">
        {#each OTHERS as other (other.name)}
          <li>
            <BidCard bid={other.bid} suit="diamonds" /><span>{other.name}</span>
          </li>
        {/each}
        <li class={{ pending: lastBid === null }}>
          {#if lastBid === null}<div class="hole"></div>{:else}<BidCard
              bid={lastBid}
              suit="diamonds"
            />{/if}
          <span>Você</span>
        </li>
      </ul>
      <div class="seg" role="group" aria-label="Sua aposta">
        {#each { length: HAND + 1 } as _, n (n)}
          <button aria-pressed={lastBid === n} onclick={() => (lastBid = n)}>
            {n}
          </button>
        {/each}
      </div>
      <p class="answer" aria-live="polite">
        {#if lastBid === null}Os outros já somam {sum}.
        {:else if sum + lastBid === HAND}<strong class="neg">Não pode.</strong>
          {sum} + {lastBid} fecha em {HAND}, e todos poderiam acertar.
        {:else}<strong>Pode.</strong> A soma dá {sum + lastBid}, diferente de {HAND}.{/if}
      </p>
    </div>
  </section>

  <section class="wrap">
    <div class="text">
      <h2>Seguir o naipe</h2>
      <p>
        Quem abriu as apostas joga a primeira carta. Os outros seguem na ordem e
        são obrigados a jogar o mesmo naipe, se tiverem.
      </p>
      <p>Quem não tem o naipe joga o naipe que quiser, inclusive o trunfo.</p>
    </div>
    <div class="demo">
      <p class="caption">A vaza abriu com:</p>
      <div class="seg" role="group" aria-label="Naipe que abriu a vaza">
        {#each SUITS as suit (suit)}
          <button
            aria-pressed={led === suit}
            aria-label={SUIT_NAMES[suit]}
            onclick={() => (led = suit)}
          >
            <SuitMark {suit} size={24} />
          </button>
        {/each}
      </div>
      <ul class="hand">
        {#each MY_HAND as card (card.rank + card.suit)}
          {const allowed = $derived(!hasLed || card.suit === led)}
          <li class={{ allowed }}>
            <PlayingCard {...card} />{#if !allowed}<span class="sr">
                não pode ser jogada
              </span>{/if}
          </li>
        {/each}
      </ul>
      <p class="answer" aria-live="polite">
        {hasLed
          ? `Você tem ${SUIT_NAMES[led].toLowerCase()}, então precisa jogar uma delas.`
          : `Você não tem ${SUIT_NAMES[led].toLowerCase()}. Vale qualquer carta.`}
      </p>
    </div>
  </section>

  <section class="wrap">
    <div class="text">
      <h2>Quem leva a vaza</h2>
      <p>
        O maior trunfo ganha. Sem trunfo na mesa, ganha a maior carta do naipe
        que abriu a vaza.
      </p>
      <p>Quem ganhou abre a próxima, até as cartas acabarem.</p>
    </div>
    <div class="demo">
      <div class="seg" role="group" aria-label="Exemplos">
        {#each TRICKS as _, i (i)}<button
            aria-pressed={trickIndex === i}
            onclick={() => openTrick(i)}
          >
            Vaza {i + 1}
          </button>{/each}
      </div>
      <p class="caption trumpline">
        Trunfo: <SuitMark suit={trick.trump} />
        {SUIT_NAMES[trick.trump]}. Ana abriu. Toque em quem ganhou.
      </p>
      <ul class="trick">
        {#each trick.cards as card, i (trickIndex + "-" + i)}
          <li
            class={{
              won: guess !== null && i === trick.winner,
              lost: guess !== null && i !== trick.winner,
            }}
          >
            <button
              onclick={() => (guess = i)}
              aria-label="{SEATS[i]}: {card.rank} de {SUIT_NAMES[card.suit]}"
            >
              <PlayingCard {...card} /><span>{SEATS[i]}</span>
            </button>
          </li>
        {/each}
      </ul>
      <p class="answer" aria-live="polite">
        {#if guess !== null}
          <strong>
            {guess === trick.winner
              ? "Isso."
              : `Não, foi ${SEATS[trick.winner]}.`}
          </strong>
          {trick.why}
        {/if}
      </p>
    </div>
  </section>

  <section class="wrap">
    <div class="text">
      <h2>Os pontos</h2>
      <p>
        Acertou zero: 5 pontos. Acertou 1: 9 pontos, e mais 2 para cada vaza
        acima disso.
      </p>
      <p>
        Errou: perde 2 pontos por vaza de diferença, para mais ou para menos.
        Quem apostou 3 e fez 1 recebe {signed(points(3, 1))}.
      </p>
      <p>No fim ganha quem tem mais pontos. Empatados dividem a vitória.</p>
    </div>
    <div class="demo">
      <table>
        <caption class="caption">
          Linhas: vazas apostadas. Colunas: vazas feitas.
        </caption>
        <thead>
          <tr>
            <td></td>{#each SCALE as n (n)}<th scope="col">
                <span class="sr">fez</span>
                {n}
              </th>{/each}
          </tr>
        </thead>
        <tbody>
          {#each SCALE as bid (bid)}
            <tr>
              <th scope="row"><span class="sr">apostou</span> {bid}</th>
              {#each SCALE as made (made)}
                <td class={{ right: bid === made, neg: bid !== made }}>
                  {signed(points(bid, made))}
                </td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>

  <footer class="wrap">
    <a class="btn primary" href="#/partida">Ir para a partida</a>
  </footer>
</article>

<style>
  article {
    background: var(--face);
  }
  .wrap {
    max-width: 1080px;
    margin: 0 auto;
    padding-inline: 1.25rem;
  }
  header {
    color: #fff;
    padding: 3rem 0;
    overflow: hidden;
  }
  .cards {
    display: none;
  }
  header p {
    max-width: 46ch;
    margin-top: 1rem;
    font-size: 1.1875rem;
    font-weight: 550;
  }

  section {
    display: grid;
    gap: 1.5rem;
    padding-block: 2.75rem;
  }
  section + section {
    border-top: 1px solid var(--line);
  }
  h2 {
    font: 600 2.5rem/1 var(--gothic);
    margin-bottom: 0.75rem;
  }
  .text p {
    max-width: 60ch;
  }
  .text p + p {
    margin-top: 0.75rem;
  }

  .demo {
    background: var(--ground);
    border-radius: var(--radius);
    padding: 1.25rem;
  }
  .caption {
    font-weight: 650;
    margin: 0.75rem 0;
    text-align: left;
  }
  .demo > .caption:first-child {
    margin-top: 0;
  }
  .answer {
    min-height: 3.2em;
    margin-top: 0.875rem;
  }

  .seg {
    display: flex;
    border: 1.5px solid var(--line);
    border-radius: var(--radius);
    background: var(--face);
    overflow: hidden;
  }
  .seg button {
    flex: 1;
    min-height: 46px;
    display: grid;
    place-items: center;
    font: 750 1.1875rem var(--cond);
    transition: background 0.15s;
  }
  .seg button + button {
    border-left: 1px solid var(--line);
  }
  @media (hover: hover) {
    .seg button:hover {
      background: var(--blue-soft);
    }
  }
  .seg button[aria-pressed="true"] {
    background: var(--yellow);
  }
  .seg button:focus-visible {
    outline-offset: -3px;
  }

  .stock {
    display: grid;
    grid-template-columns: 120px 120px;
    justify-content: center;
    gap: 1.25rem;
    align-items: end;
  }
  .back {
    aspect-ratio: 100/140;
    border: 6px solid #fff;
    border-radius: 10px;
    box-shadow:
      0 0 0 1px var(--line),
      0 5px 0 -1px #fff,
      0 5px 0 0 var(--line),
      0 10px 0 -1px #fff,
      0 10px 0 0 var(--line),
      0 18px 20px -8px rgb(18 42 112 / 0.4);
  }
  .turned {
    filter: drop-shadow(0 4px 7px rgb(18 42 112 / 0.25));
  }
  .stock .caption {
    grid-column: 2;
    margin: 0;
    text-align: center;
  }

  .bids {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 104px));
    gap: 0.625rem;
    margin-bottom: 1rem;
  }
  .bids span,
  .trick span {
    display: block;
    text-align: center;
    font-weight: 650;
    margin-top: 0.3rem;
  }
  .hole {
    aspect-ratio: 100/118;
    border: 2px dashed var(--ink-2);
    border-radius: 8px;
  }

  .hand {
    display: flex;
    justify-content: center;
    padding: 1.75rem 0 0.5rem;
  }
  .hand li {
    width: 27%;
    max-width: 116px;
    margin-right: -8%;
    transition:
      transform 0.35s var(--ease),
      filter 0.35s;
    filter: brightness(0.86) saturate(0.4);
  }
  .hand li:last-child {
    margin-right: 0;
  }
  .hand li.allowed {
    transform: translateY(-16px);
    filter: drop-shadow(0 6px 8px rgb(18 42 112 / 0.3));
  }

  .trumpline :global(svg) {
    vertical-align: -0.2em;
  }
  .trick {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 116px));
    justify-content: center;
    gap: 0.625rem;
    padding-top: 0.75rem;
  }
  .trick li {
    transition:
      transform 0.35s var(--ease),
      filter 0.35s;
  }
  .trick button {
    width: 100%;
    border-radius: 8px;
  }
  .trick .won {
    transform: translateY(-10px);
  }
  .trick .won span {
    background: var(--yellow);
    border-radius: 6px;
  }
  .trick .lost :global(svg) {
    filter: brightness(0.86) saturate(0.4);
  }

  table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    text-align: center;
    background: var(--face);
  }
  table caption {
    background: var(--ground);
    margin: 0;
    padding-bottom: 0.75rem;
  }
  th,
  td {
    height: 44px;
    padding: 0;
    border: 1px solid var(--line);
    font: 700 1.1875rem var(--cond);
  }
  thead th,
  tbody th,
  thead td {
    background: var(--blue-soft);
  }
  .right {
    background: var(--yellow);
    font-weight: 850;
  }

  footer {
    padding-block: 0.5rem 3.5rem;
  }
  .btn {
    text-decoration: none;
  }

  @media (min-width: 860px) {
    header {
      padding: 5rem 0;
    }
    header .wrap {
      position: relative;
    }
    .cards {
      --card: 155px;
      display: block;
      position: absolute;
      right: 1.25rem;
      top: -1rem;
      width: 400px;
      height: 100%;
    }
    section {
      grid-template-columns: 1fr 1.15fr;
      gap: 4rem;
      padding-block: 4.5rem;
      align-items: center;
    }
    h2 {
      font-size: 3rem;
    }
    .demo {
      padding: 2rem;
    }
  }
</style>
