import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join } from "node:path";

// SVG viewers understand system-ui. Rasterizers also need concrete families:
// try the host's UI fonts, then faces close to Pele's Helvetica-like metrics.
const hostFonts: Partial<Record<NodeJS.Platform, string>> = {
  darwin: "SF Pro, SF Pro Text, Helvetica Neue",
  win32: "Segoe UI Variable Text, Segoe UI",
  android: "Roboto, Noto Sans",
  linux: "Adwaita Sans, Cantarell, Ubuntu, Noto Sans",
};
const fallback =
  "Arial, Helvetica, Liberation Sans, DejaVu Sans, Noto Sans, sans-serif";
const mono =
  "Menlo, Consolas, Liberation Mono, DejaVu Sans Mono, Noto Sans Mono, Courier New, monospace";

function savedStack(): string | undefined {
  const xdg = process.env.XDG_CONFIG_HOME;
  const root = xdg && isAbsolute(xdg) ? xdg : join(homedir(), ".config");
  try {
    return (
      readFileSync(join(root, "pi-pele", "font"), "utf8").trim() || undefined
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

// Accept family names, not arbitrary CSS: these will be serialized inside an
// SVG style attribute. Preserve generic keywords as keywords, not named faces.
function family(entry: string): string {
  const trimmed = entry.trim();
  const name = /^(["'])(.*)\1$/u.exec(trimmed)?.[2] ?? trimmed;
  if (!/^[\p{L}\p{N}_.-]+(?: [\p{L}\p{N}_.-]+)*$/u.test(name))
    throw new Error("Expected a comma-separated font stack of family names.");
  return trimmed === name &&
    /^(?:(?:ui-)?(?:sans-serif|serif|monospace|rounded)|system-ui|cursive|fantasy|math|fangsong|emoji)$/i.test(
      name,
    )
    ? name.toLowerCase()
    : `'${name}'`;
}

export function diagramFonts(
  stack = savedStack(),
  platform = process.platform,
) {
  return {
    "--pele-font": [
      ...(stack === undefined ? [] : stack.split(",").map(family)),
      "system-ui",
      hostFonts[platform],
      fallback,
    ]
      .filter(Boolean)
      .join(", "),
    "--pele-font-mono": mono,
  };
}
