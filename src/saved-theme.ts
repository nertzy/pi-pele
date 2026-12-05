import { type Color, parseColor } from "@earendil-works/pi-tui";

import { diagramPalette } from "./palette.ts";
import type { ThemeVariables } from "./static-svg.ts";

function isMap(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Resolve the Pi tokens a diagram uses, without loading Pi or probing a terminal. */
export function savedThemeVariables(document: unknown): ThemeVariables {
  if (!isMap(document) || !isMap(document.colors)) {
    throw new Error("Expected a Pi theme JSON object with a colors map.");
  }
  const { colors, vars = {}, appearance } = document;
  if (!isMap(vars)) throw new Error("Expected vars to be a map.");
  if (
    appearance !== undefined &&
    appearance !== "light" &&
    appearance !== "dark"
  ) {
    throw new Error("Expected appearance to be light or dark.");
  }
  const light = appearance === "light";
  const resolve = (name: string, initial: unknown, fallback: string): Color => {
    let value = initial;
    const seen = new Set<string>();
    while (
      typeof value === "string" &&
      value !== "" &&
      !/^(?:#|ok(?:lch|hsl)\()/i.test(value)
    ) {
      if (seen.has(value))
        throw new Error(`${name}: cyclic theme variable ${value}`);
      if (!Object.hasOwn(vars, value))
        throw new Error(`${name}: unknown theme variable ${value}`);
      seen.add(value);
      value = vars[value];
    }
    if (typeof value !== "number" && typeof value !== "string") {
      throw new Error(`Expected a color for ${name}.`);
    }
    try {
      return parseColor(value === "" ? fallback : value);
    } catch (error) {
      throw new Error(
        `${name}: ${error instanceof Error ? error.message : error}`,
      );
    }
  };

  const foreground = light ? "#000000" : "#e5e5e7";
  const token = (name: string) => resolve(name, colors[name], foreground);
  const exported = document.export ?? {};
  if (!isMap(exported)) throw new Error("Expected export to be a map.");
  const page = resolve(
    "export.pageBg",
    exported.pageBg ?? "",
    light ? "#ffffff" : "#000000",
  );
  return diagramPalette(
    {
      text: token("text"),
      muted: token("muted"),
      borderMuted: token("borderMuted"),
      accent: token("accent"),
      error: token("error"),
    },
    page,
  );
}
