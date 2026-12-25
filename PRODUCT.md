# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Delegado: Vite + Svelte 5 + TypeScript, site estático, sem servidor. Os dados ficam no aparelho.

## Users
Uma família de 3 a 8 pessoas em volta de uma mesa. Uma pessoa anota no celular, entre uma rodada e outra, com as cartas na mão. Os outros olham o placar de longe. Quem chega novo consulta as regras.

## Product Purpose
Anotar apostas e vazas do Der Trumpfen, calcular os pontos e explicar as regras. Funciona se ninguém precisar de papel e se um toque errado nunca estragar a partida.

## Operating Context
Partida longa: de 12 rodadas (8 jogadores) a 34 (3 jogadores). O celular é bloqueado, passa de mão em mão e pode ficar sem rede.

## Capabilities and Constraints
- Baralho de 52 cartas, sem curingas. Uma carta aberta define o trunfo.
- N = maior número de cartas por jogador que deixa ao menos uma para o trunfo: floor(51 / jogadores).
- Rodadas de N até 1, depois de 1 até N.
- Apostas em ordem. O último não pode fechar a soma no número de cartas da rodada.
- É obrigatório seguir o naipe. Quem não tem joga qualquer carta, inclusive trunfo.
- Acerto: 5 pontos para aposta zero, 7 + 2 × aposta para as demais. Erro: -2 por vaza de diferença.
- Quem abre as apostas muda a cada rodada, na ordem da mesa.

## Product Principles
- Todo registro pode ser corrigido a qualquer momento, inclusive em rodadas antigas.
- Toda ação pode ser desfeita.
- O app avisa sobre inconsistências e diz a diferença, sem travar a partida.
- Anotar uma rodada exige toques, nunca teclado.

## Accessibility & Inclusion
Alvos de toque grandes, contraste AA, uso por teclado, informação nunca só por cor.

## Regras confirmadas em 2026-12-23
- A rodada de 1 carta acontece duas vezes.
- O Ás é a maior carta.
- Quem abre as apostas joga a primeira carta da rodada.
- O grupo pode começar com menos cartas que o máximo. A escolha é feita no início.
- Empatados dividem a vitória.
