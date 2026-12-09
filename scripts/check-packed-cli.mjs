import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { accessSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

// Install outside the checkout: the CLI must not see its dev dependencies.
const tarball = resolve(process.argv[2]);
const cwd = mkdtempSync(join(tmpdir(), "pi-pele-install-"));
try {
  execFileSync(
    "npm",
    [
      "install",
      "--prefix",
      cwd,
      "--no-save",
      "--no-audit",
      "--no-fund",
      tarball,
    ],
    { cwd, stdio: "inherit" },
  );
  const pkg = join(cwd, "node_modules/pi-pele");
  for (const path of ["extension.ts", "skills/pi-pele/SKILL.md"])
    accessSync(join(pkg, path));
  const cli = join(cwd, "node_modules/.bin/pi-pele");
  for (const format of ["svg", "png"]) {
    const output = join(cwd, `diagram.${format}`);
    execFileSync(
      cli,
      ["--output", output, "--theme", "light", "--font-stack", "Example Sans"],
      { cwd, input: "flowchart LR\n  A --> B\n" },
    );
    const bytes = readFileSync(output);
    if (format === "svg")
      assert.match(bytes.toString(), /font-family:'Example Sans'/);
    else assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  }
  console.log(
    "Installed CLI rendered SVG and PNG; Pi extension and skill present.",
  );
} finally {
  rmSync(cwd, { force: true, recursive: true });
}
