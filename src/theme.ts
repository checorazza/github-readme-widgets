export interface Theme {
  background: string;
  text: string;
  muted: string;
  /** Days of the current streak. */
  accent: string;
  /** Every other day. */
  bar: string;
  /** Strength of the language colors, in percent. */
  pastel: { saturation: number; lightness: number };
}

export const themes = {
  dark: {
    background: "#0B1B2B",
    text: "#E0F2FE",
    muted: "#8FB8D6",
    accent: "#38BDF8",
    bar: "#23506F",
    pastel: { saturation: 75, lightness: 81 },
  },
  light: {
    background: "#E0F2FE",
    text: "#0B2A43",
    muted: "#33658A",
    accent: "#0284C7",
    bar: "#A3CBE3",
    pastel: { saturation: 62, lightness: 70 },
  },
} satisfies Record<string, Theme>;
