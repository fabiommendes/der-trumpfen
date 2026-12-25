# Der Trumpfen

Placar e regras do Der Trumpfen, um jogo de vazas e apostas para 3 a 8 pessoas.

Jogue em https://fabiommendes.github.io/der-trumpfen/

Site estático, sem servidor. A partida fica salva no navegador do aparelho.

```sh
npm install
npm run dev      # desenvolvimento
npm run check    # tipos e testes
npm run build    # gera dist/, que pode ser hospedado em qualquer lugar
npm run preview  # serve dist/
```

As regras estão em `src/lib/game.ts`. O histórico de desfazer e a gravação estão em `src/lib/store.svelte.ts`.
