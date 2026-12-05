import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { fileURLToPath } from "node:url";

import { decode } from "./png.ts";

const bin = fileURLToPath(new URL("../bin/pi-pele.mjs", import.meta.url));
const source = "flowchart LR\n  A --> B\n";

function setup(t: TestContext) {
  const cwd = mkdtempSync(join(tmpdir(), "pi-pele-cli-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  return {
    file: (name: string) => join(cwd, name),
    run: (args: string[], input = "") =>
      spawnSync(process.execPath, [bin, ...args], {
        cwd,
        env: { ...process.env, XDG_CONFIG_HOME: cwd },
        input,
        encoding: "utf8",
        timeout: 15000,
      }),
  };
}

test("renders a Mermaid file to a nested SVG", (t) => {
  const { run, file } = setup(t);
  writeFileSync(file("sample.mmd"), source);
  const result = run([
    "sample.mmd",
    "--output",
    "docs/diagram.svg",
    "--theme",
    "dark",
  ]);
  assert.equal(result.status, 0, result.stderr);
  const svg = readFileSync(file("docs/diagram.svg"), "utf8");
  assert.match(svg, /<svg\b/);
  assert.match(svg, /#1e1e1e/);
});

test("uses the user's font unless a per-render stack overrides it", (t) => {
  const { run, file } = setup(t);
  mkdirSync(file("pi-pele"));
  writeFileSync(file("pi-pele/font"), "Preferred Sans\n");
  const args = ["--output", "label.svg", "--theme", "light"];
  assert.equal(run(args, source).status, 0);
  assert.match(
    readFileSync(file("label.svg"), "utf8"),
    /font-family:'Preferred Sans', system-ui/,
  );
  const result = run(
    [...args, "--font-stack", '"Example Sans", Fallback'],
    source,
  );
  assert.equal(result.status, 0, result.stderr);
  const svg = readFileSync(file("label.svg"), "utf8");
  assert.match(svg, /font-family:'Example Sans', 'Fallback', system-ui/);
  assert.doesNotMatch(svg, /Preferred Sans/);
});

test("an unavailable preferred family falls through to the same PNG", (t) => {
  const { run, file } = setup(t);
  const args = ["--output", "flow.png", "--theme", "dark"];
  assert.equal(run(args, source).status, 0);
  const plain = readFileSync(file("flow.png"));
  assert.equal(
    run([...args, "--font-stack", "Not A Real Typeface 987"], source).status,
    0,
  );
  assert.deepEqual(readFileSync(file("flow.png")), plain);
});

test("rejects malformed font stacks before writing a file", (t) => {
  const { run, file } = setup(t);
  for (const stack of ["Font;fill:red", "Sans,,Serif", "", "A<b>"]) {
    const result = run(
      ["--output", "bad.svg", "--theme", "light", "--font-stack", stack],
      source,
    );
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Expected a comma-separated font stack/);
    assert.equal(existsSync(file("bad.svg")), false);
  }
});

test("renders stdin with a saved Pi palette to a scaled PNG", (t) => {
  const { run, file } = setup(t);
  writeFileSync(
    file("sample.json"),
    JSON.stringify({
      vars: { page: "base", base: "#123456" },
      export: { pageBg: "page" },
      appearance: "light",
      colors: {
        toolPendingBg: "#ffaa00",
        text: "",
        accent: 4,
        error: "#c00",
        muted: "okhsl(0 0% 50%)",
        borderMuted: "oklch(0.5 0 0)",
      },
    }),
  );
  const result = run(
    ["--output", "diagram.png", "--pi-theme", "sample.json", "--scale", "1"],
    source,
  );
  assert.equal(result.status, 0, result.stderr);
  assert.equal(decode(readFileSync(file("diagram.png"))).corner, "123456");
  assert.equal(decode(readFileSync(file("diagram.png"))).height, 64);
});

test("reports invalid arguments and Mermaid errors without writing output", (t) => {
  const { run, file } = setup(t);
  for (const [args, error] of [
    [[], /theme/i],
    [["--theme", "pi"], /light.*dark/],
    [["--theme", "light", "--pi-theme", "theme.json"], /exactly one/i],
    [["--theme", "light", "--scale", "Infinity"], /scale/i],
    [["--theme", "light"], /Parse error on line 2/],
  ] as const) {
    const result = run(
      ["--output", "bad.png", ...args],
      "flowchart LR\n  A --> [oops",
    );
    assert.equal(result.status, 1);
    assert.match(result.stderr, error);
    assert.equal(existsSync(file("bad.png")), false);
  }
});
