import { mkdir, writeFile } from "node:fs/promises";
import { dirname, extname } from "node:path";

import type { Diagram } from "./diagram.ts";
import { rasterize } from "./rasterize.ts";

/** Device pixels per CSS pixel in a PNG file, unless the call sets `scale`. */
const FILE_SCALE = 2;
const FILE_MAX_SIDE = 8192;

type FileFormat = "svg" | "png";

export function fileFormat(output: string): FileFormat {
  const extension = extname(output).toLowerCase();
  if (extension === ".svg") return "svg";
  if (extension === ".png") return "png";
  throw new Error(`Expected output to end in .svg or .png, got ${output}`);
}

/**
 * Write the diagram at its own size, and say what a reader of the result
 * cannot tell from the diagram's size alone: a PNG's size in pixels.
 */
export async function writeDiagramFile(
  diagram: Diagram,
  file: string,
  scale = FILE_SCALE,
): Promise<string> {
  const raster =
    fileFormat(file) === "png"
      ? rasterize(diagram, { scale, maxSide: FILE_MAX_SIDE })
      : undefined;

  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, raster?.png ?? diagram.svg);
  return raster ? `, ${raster.width}x${raster.height} pixels` : "";
}
