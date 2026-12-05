import assert from "node:assert/strict";
import { test } from "node:test";

import { savedThemeVariables } from "../src/saved-theme.ts";

const colors = {
  toolPendingBg: "#ffaa00",
  text: "",
  muted: 4,
  borderMuted: "#789",
  accent: "ink",
  error: "#e00",
};
const vars = { ink: "okhsl(229 5% 24%)" };

test("resolves only the diagram tokens, with predictable defaults offline", () => {
  for (const [appearance, fg, bg] of [
    ["light", "#000000", "#ffffff"],
    ["dark", "#e5e5e7", "#000000"],
    [undefined, "#e5e5e7", "#000000"],
  ]) {
    const theme = savedThemeVariables({ appearance, colors, vars });
    assert.equal(theme["--pele-fg"], fg);
    assert.equal(theme["--pele-bg"], bg);
    assert.equal(theme["--pele-accent"], "#34383a");
    assert.equal(theme["--pele-muted"], "#000080");
  }
});

test("identifies unresolved or cyclic palette entries by token", () => {
  assert.throws(
    () => savedThemeVariables({ colors, vars: { ink: "ink" } }),
    /accent.*cycl/i,
  );
  assert.throws(
    () => savedThemeVariables({ colors, vars: { ink: "unknown" } }),
    /accent.*unknown/i,
  );
  assert.throws(() => savedThemeVariables({ colors: {} }), /text/);
});
