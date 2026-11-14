export interface Theme {
  background: string;
  accent: string;
  icon: string;
  number: string;
  label: string;
  divider: string;
  /** Strength of the language colors, in percent. */
  pastel: { saturation: number; lightness: number };
}

export const themes = {
  dark: {
    background: "#0B1B2B",
    accent: "#38BDF8",
    icon: "#7DD3FC",
    number: "#E0F2FE",
    label: "#7DD3FC",
    divider: "#E4E2E2",
    pastel: { saturation: 75, lightness: 81 },
  },
  light: {
    background: "#E0F2FE",
    accent: "#0284C7",
    icon: "#0EA5E9",
    number: "#0B2A43",
    label: "#0369A1",
    divider: "#7DB9DC",
    pastel: { saturation: 62, lightness: 70 },
  },
} satisfies Record<string, Theme>;
