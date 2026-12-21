import { Theme, type ThemeAppearance } from "@earendil-works/pi-coding-agent";
import type { Color } from "@earendil-works/pi-tui";

import { diagramPalette, type PaletteColors } from "./palette.ts";

import type { Canvas, ThemeVariables } from "./static-svg.ts";
import { THEMES } from "./themes.ts";

/** The part of Pi's `Theme` a diagram is colored from. */
export interface PiTheme {
  readonly colors: PaletteColors & { readonly toolPendingBg: Color };
  readonly appearance?: ThemeAppearance;
}

/** The part of Pi's extension context a render reads. */
export interface Session {
  readonly cwd: string;
  /** Pi's run mode; only `"tui"` has a theme on screen to match. */
  readonly mode: string;
  readonly ui: { readonly theme: PiTheme };
}

/** How a diagram is drawn: its colors, and what lies behind it. */
export interface Look {
  readonly theme: ThemeVariables;
  readonly canvas: Canvas;
}

/**
 * The look of a diagram this session shows.
 *
 * In the terminal UI a diagram is a figure on the terminal's page: the Pi
 * theme's colors on a clear canvas, so the page itself is its background.
 * That holds where the page is not one flat color, too, as in a translucent
 * window. Where there is no UI there is no page, so the diagram is the light
 * theme on its own painted background.
 */
export function sessionLook(session: Session): Look {
  // Outside the terminal UI Pi has no theme, and reading it throws.
  if (session.mode !== "tui") return { theme: THEMES.light, canvas: "painted" };

  const { theme } = session.ui;
  return {
    theme: piThemeVariables(
      theme,
      pageColor(theme) ?? theme.colors.toolPendingBg,
    ),
    canvas: "clear",
  };
}

/**
 * The color of the terminal's page as Pi knows it, or `undefined` when Pi
 * cannot say.
 *
 * Pi's themes color panels and text, and have no token for the page behind
 * them: that is the terminal's own background. Pi asks the terminal for it,
 * though, and gives it to any background token a theme leaves unset. So a
 * theme with every token unset and the active theme's appearance reads the
 * page back: the color the terminal reported, or Pi's guess for that
 * appearance when the terminal reported none.
 */
export function pageColor(theme: PiTheme): Color | undefined {
  // The tokens are the running Pi's, whichever version that is.
  const unset = Object.fromEntries(
    Object.keys(theme.colors).map((token) => [token, ""]),
  );
  try {
    // Pass the active theme's appearance: an all-unset Theme has no concrete
    // colors to detect it from, so omitting it falls back to dark whenever the
    // terminal reports no background and leaves light themes black-on-black.
    return new Theme(
      unset as ConstructorParameters<typeof Theme>[0],
      {} as ConstructorParameters<typeof Theme>[1],
      "truecolor",
      theme.appearance ? { appearance: theme.appearance } : undefined,
    ).colors.toolPendingBg;
  } catch {
    return undefined;
  }
}

/**
 * Pele variables that make a diagram look like part of the Pi theme, on a
 * page of the color `page`.
 *
 * A clear canvas alone would not do: Pele also fills with its background
 * color inside a diagram, behind an edge label to interrupt the line under
 * it, in a hollow marker, between the slices of a pie. Those have to be the
 * page's color to disappear into it.
 *
 * Pi has no tokens for a fill on the page either, so node and subgraph fills
 * are the page color stepped toward the text color, the same relationship
 * Pele's own defaults have to their background. That keeps them visible in
 * light and dark themes alike.
 */
export function piThemeVariables(
  { colors }: PiTheme,
  page: Color,
): ThemeVariables {
  return diagramPalette(colors, page);
}
