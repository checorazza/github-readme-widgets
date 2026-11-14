import type { Theme } from "./theme.js";

// Centered on x = 0 and standing on y = 0. The flame is 124 wide and 154 tall.
const OUTER =
  "M0 0C-42 0-62-28-62-58C-62-84-46-98-38-120C-34-108-28-101-20-99C-24-122-8-142 8-154C6-132 20-122 32-105C36-111 38-118 38-127C54-108 62-84 62-58C62-28 42 0 0 0Z";
const MIDDLE =
  "M0-4C-36-4-52-28-52-52C-52-76-36-86-28-102C-24-92-18-88-12-88C-14-104-4-120 6-128C6-110 16-102 26-88C30-92 32-96 32-102C46-88 52-72 52-52C52-28 36-4 0-4Z";
const CORE = "M0-8C-30-8-43-28-43-47C-43-70-20-80-4-104C2-84 43-72 43-47C43-28 30-8 0-8Z";

const NUMBER_COLOR = "#3B1A0B";
const SPARKS = [
  { x: -50, y: -122, r: 3, delay: 0 },
  { x: 50, y: -134, r: 2.5, delay: 0.9 },
  { x: -18, y: -140, r: 2, delay: 1.6 },
];

/** A flame with the number inside, `scale` 1 being 154 tall. It goes out when the number is 0. */
export function flame(value: number, theme: Theme, x: number, y: number, scale: number): string {
  const text = value.toLocaleString("en-US");
  const size = text.length <= 2 ? 54 : text.length === 3 ? 42 : 30;
  const lit = value > 0;
  const [outer, middle, core] = lit ? ["#F98F6F", "#FDBA74", "#FDE68A"] : [theme.ember, theme.ember, theme.ember];
  const sparks = lit
    ? SPARKS.map(
        ({ x, y, r, delay }) =>
          `<circle class="spark" style="animation-delay: ${delay}s" cx="${x}" cy="${y}" r="${r}" fill="${middle}"/>`,
      ).join("")
    : "";
  return `<g transform="translate(${x} ${y}) scale(${scale})">
<g${lit ? ' class="flicker" style="transform-origin: 0 0"' : ""}>
<path d="${OUTER}" fill="${outer}"/>
<path d="${MIDDLE}" fill="${middle}"/>
<path d="${CORE}" fill="${core}"/>
</g>
${sparks}
<text y="${-46 + Math.round(size * 0.36)}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${lit ? NUMBER_COLOR : theme.text}">${text}</text>
</g>`;
}
