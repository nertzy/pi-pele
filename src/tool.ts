import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import type { TextContent } from "@earendil-works/pi-ai";
import { withFileMutationQueue } from "@earendil-works/pi-coding-agent";

import { renderDiagram } from "./diagram.ts";
import { fileFormat, writeDiagramFile } from "./output.ts";
import { type Look, type Session, sessionLook } from "./pi-theme.ts";
import { previewPng } from "./preview.ts";
import { THEMES } from "./themes.ts";

/** The `render_diagram` tool's arguments. */
export interface RenderDiagramParams {
  readonly source?: string;
  readonly path?: string;
  readonly output?: string;
  readonly theme?: "pi" | "light" | "dark";
  readonly scale?: number;
}

/** What the session keeps of a call to draw it, and no model reads. */
export interface RenderDiagramDetails {
  /** The diagram as a base64 PNG. */
  readonly png: string;
  /** A sentence naming the file the call wrote, when it wrote one. */
  readonly wrote?: string;
}

export interface RenderDiagramResult {
  readonly content: TextContent[];
  readonly details: RenderDiagramDetails;
}

/**
 * Render a diagram for the session to look at, and write it to a file when
 * `output` names one.
 *
 * The picture is for the person at the terminal. The model already has the
 * Mermaid source, so its part of the result is text, and the PNG travels in
 * `details`, which Pi keeps out of a model's context.
 *
 * A diagram that is only looked at matches the Pi theme. A file is shown
 * somewhere else (a README, a slide), where this session's colors mean
 * nothing, so writing one requires the caller to choose its theme. It has no
 * page behind it there either, so its canvas is always painted.
 */
export async function renderDiagramCall(
  params: RenderDiagramParams,
  session: Session,
): Promise<RenderDiagramResult> {
  const { output } = params;
  if ((params.source === undefined) === (params.path === undefined)) {
    throw new Error("Expected exactly one of source and path.");
  }
  if (output !== undefined) fileFormat(output);
  if (output !== undefined && params.theme === undefined) {
    throw new Error(
      `Expected theme with output. Choose "light" or "dark" to suit where ${output} will be shown, or "pi" to keep this session's colors.`,
    );
  }

  const source =
    params.source ??
    (await readFile(inCwd(session, params.path ?? ""), "utf8"));
  const { theme, canvas } = look(params.theme, session);
  const diagram = renderDiagram(source, theme, { canvas });
  const rendered = `Rendered ${diagram.type} diagram, ${diagram.width}x${diagram.height}.`;

  if (output === undefined) {
    return {
      content: [{ type: "text", text: rendered }],
      details: { png: previewPng(diagram) },
    };
  }
  const file = inCwd(session, output);
  const painted = canvas === "painted" ? diagram : renderDiagram(source, theme);
  const written = await withFileMutationQueue(file, () =>
    writeDiagramFile(painted, file, params.scale),
  );
  const wrote = `Wrote ${output}${written}.`;
  return {
    content: [{ type: "text", text: `${rendered} ${wrote}` }],
    details: { png: previewPng(diagram), wrote },
  };
}

/** One line that identifies a call while it runs, from whatever has arrived. */
export function callSummary(params: RenderDiagramParams): string {
  const subject = params.path ?? openingLine(params.source ?? "");
  const target = params.output === undefined ? "" : ` → ${params.output}`;
  const theme = params.theme === undefined ? "" : ` (${params.theme})`;
  return `${subject}${target}${theme}`;
}

/** Resolve a path argument, less the `@` some models prefix paths with. */
function inCwd(session: Session, path: string): string {
  return resolve(session.cwd, path.replace(/^@/, ""));
}

/**
 * A fixed theme is drawn on its own background wherever it is shown: a dark
 * diagram on a light terminal's page would not be readable.
 */
function look(theme: RenderDiagramParams["theme"], session: Session): Look {
  return theme === "light" || theme === "dark"
    ? { theme: THEMES[theme], canvas: "painted" }
    : sessionLook(session);
}

/** The line that declares the diagram's type, past front matter and comments. */
function openingLine(source: string): string {
  const lines = source.split("\n").map((line) => line.trim());
  const frontMatterEnd = lines[0] === "---" ? lines.indexOf("---", 1) : -1;
  return (
    lines
      .slice(frontMatterEnd + 1)
      .find((line) => line !== "" && !line.startsWith("%%")) ?? ""
  );
}
