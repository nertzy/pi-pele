import assert from "node:assert/strict";
import { test } from "node:test";
import { diagramFonts } from "../src/fonts.ts";

for (const [platform, first] of [
  ["darwin", "SF Pro"],
  ["win32", "Segoe UI Variable Text"],
  ["linux", "Adwaita Sans"],
  ["android", "Roboto"],
] as const) {
  test(`puts concrete ${platform} UI fonts after the viewer's system-ui`, () => {
    assert.ok(
      diagramFonts("Example Sans", platform)["--pele-font"].startsWith(
        `'Example Sans', system-ui, ${first}, `,
      ),
    );
  });
}

test("keeps generic families unquoted and monospace labels unchanged", () => {
  const stack = diagramFonts("'Type 1', ui-serif, serif");
  assert.match(stack["--pele-font"], /^'Type 1', ui-serif, serif, system-ui,/);
  assert.equal(
    stack["--pele-font-mono"],
    diagramFonts("Alternative")["--pele-font-mono"],
  );
});
