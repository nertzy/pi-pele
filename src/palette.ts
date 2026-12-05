import { type Color, colorToHex, mixColors } from "@earendil-works/pi-tui";

import type { ThemeVariables } from "./static-svg.ts";
import { FONTS } from "./themes.ts";

export type PaletteColors = Readonly<
  Record<"text" | "muted" | "borderMuted" | "accent" | "error", Color>
>;

/** Draw surfaces as steps from the page toward its text color. */
export function diagramPalette(
  colors: PaletteColors,
  page: Color,
): ThemeVariables {
  const toward = (amount: number) =>
    colorToHex(mixColors(page, colors.text, amount, "srgb"));

  return {
    ...FONTS,
    "--pele-bg": colorToHex(page),
    "--pele-fg": colorToHex(colors.text),
    "--pele-muted": colorToHex(colors.muted),
    "--pele-line": colorToHex(colors.text),
    "--pele-surface": toward(0.06),
    "--pele-surface-alt": toward(0.12),
    "--pele-border": colorToHex(colors.borderMuted),
    "--pele-accent": colorToHex(colors.accent),
    "--pele-critical": colorToHex(colors.error),
  };
}
