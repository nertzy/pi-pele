import type { ThemeVariables } from "./static-svg.ts";

/**
 * Fixed themes, for a diagram that should not depend on where it was drawn,
 * such as a file bound for documentation. Light sets no colors: Pele's
 * defaults are its light theme. Series colors are left to Pele in both, since
 * its default palette reads on either background.
 */
export const THEMES: Readonly<Record<"light" | "dark", ThemeVariables>> = {
  light: {},
  dark: {
    "--pele-bg": "#1e1e1e",
    "--pele-fg": "#e6e6e6",
    "--pele-muted": "#a0a0a0",
    "--pele-line": "#c8c8c8",
    "--pele-surface": "#2b2b2b",
    "--pele-surface-alt": "#383838",
    "--pele-border": "#707070",
    "--pele-accent": "#7c9cf0",
  },
};
