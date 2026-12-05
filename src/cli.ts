import { readFile } from "node:fs/promises";
import { text } from "node:stream/consumers";
import { parseArgs } from "node:util";

import { renderDiagram } from "./diagram.ts";
import { fileFormat, writeDiagramFile } from "./output.ts";
import { THEMES } from "./themes.ts";

const usage = `Usage: pi-pele [input.mmd|-] --output <file.svg|file.png> (--theme light|dark | --pi-theme <file.json>) [--scale <number>] [--font-stack <families>]

Read Mermaid from a file or stdin. Set --scale for PNG pixels per diagram unit (default 2).`;

async function loadTheme(theme?: string, path?: string) {
  if ((theme === undefined) === (path === undefined)) {
    throw new Error(
      "Choose exactly one of --theme light|dark or --pi-theme <file.json>.",
    );
  }
  if (path !== undefined) {
    const { savedThemeVariables } = await import("./saved-theme.ts");
    const content = await readFile(path, "utf8");
    try {
      return savedThemeVariables(JSON.parse(content.replace(/^\uFEFF/, "")));
    } catch (error) {
      throw new Error(
        `${path}: ${error instanceof Error ? error.message : error}`,
      );
    }
  }
  if (theme !== "light" && theme !== "dark")
    throw new Error("Expected --theme light or dark.");
  return THEMES[theme];
}

export async function main(args: string[]): Promise<void> {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      help: { type: "boolean", short: "h" },
      output: { type: "string", short: "o" },
      theme: { type: "string" },
      "pi-theme": { type: "string" },
      scale: { type: "string" },
      "font-stack": { type: "string" },
    },
  });
  if (values.help) {
    console.log(usage);
    return;
  }
  if (!values.output || positionals.length > 1) throw new Error(usage);
  const format = fileFormat(values.output);
  const scale = values.scale === undefined ? undefined : Number(values.scale);
  if (
    scale !== undefined &&
    (format !== "png" || !Number.isFinite(scale) || scale <= 0)
  ) {
    throw new Error(
      "Expected --scale to be a positive finite number for PNG output.",
    );
  }
  const theme = await loadTheme(values.theme, values["pi-theme"]);
  const [path = "-"] = positionals;
  if (path === "-" && process.stdin.isTTY)
    throw new Error("Supply a Mermaid file or pipe Mermaid text on stdin.");
  const source =
    path === "-" ? await text(process.stdin) : await readFile(path, "utf8");
  const diagram = renderDiagram(source, theme, {
    fontStack: values["font-stack"],
  });
  const dimensions = await writeDiagramFile(diagram, values.output, scale);
  console.log(`Wrote ${values.output}${dimensions}.`);
}
