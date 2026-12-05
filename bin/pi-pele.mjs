#!/usr/bin/env node
import { createJiti } from "jiti";

try {
  // Node does not strip types in node_modules. Load the same TypeScript
  // sources from a packed install as from a checkout, without a build step.
  const { main } = await createJiti(import.meta.url).import("../src/cli.ts");
  await main(process.argv.slice(2));
} catch (error) {
  console.error("pi-pele:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
