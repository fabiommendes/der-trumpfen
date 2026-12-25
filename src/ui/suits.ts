import type { Suit } from "../lib/game";

/** Contornos em uma caixa de 100 x 100. */
export const SUIT_PATHS: Record<Suit, string> = {
  spades: "M50 6C56 24 92 40 92 62C92 75 82 82 72 82C64 82 57 78 54 71C55 82 58 90 66 95H34C42 90 45 82 46 71C43 78 36 82 28 82C18 82 8 75 8 62C8 40 44 24 50 6Z",
  hearts: "M50 93C20 67 7 50 7 32C7 17 17 8 29 8C39 8 46 14 50 24C54 14 61 8 71 8C83 8 93 17 93 32C93 50 80 67 50 93Z",
  clubs: "M50 7A21 21 0 0 1 66 41A21 21 0 1 1 54 71C55 82 58 90 66 95H34C42 90 45 82 46 71A21 21 0 1 1 34 41A21 21 0 0 1 50 7Z",
  diamonds: "M50 4C60 22 72 38 86 50C72 62 60 78 50 96C40 78 28 62 14 50C28 38 40 22 50 4Z",
};

export const isRed = (suit: Suit) => suit === "hearts" || suit === "diamonds";
export const suitColor = (suit: Suit) => (isRed(suit) ? "var(--red)" : "var(--ink)");
