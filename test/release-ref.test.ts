import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { type TestContext, test } from "node:test";

const script = resolve("scripts/check-release-ref.ts");
// Fixture commits and tags never consult the developer's hooks or signing setup.
const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: devNull,
  GIT_CONFIG_NOSYSTEM: "1",
};

function fixture(t: TestContext) {
  const cwd = mkdtempSync(join(tmpdir(), "pi-pele-release-ref-"));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  const git = (...args: string[]) =>
    execFileSync(
      "git",
      [
        "-c",
        "user.name=Release Test",
        "-c",
        "user.email=release@example.com",
        ...args,
      ],
      { cwd, env },
    );
  git("init", "--quiet");
  writeFileSync(join(cwd, "package.json"), '{"version":"1.2.3"}\n');
  git("add", "package.json");
  git("commit", "-qm", "fixture");
  return {
    git,
    check(type: string, name: string) {
      return spawnSync(process.execPath, [script], {
        cwd,
        encoding: "utf8",
        env: { ...env, GITHUB_REF_TYPE: type, GITHUB_REF_NAME: name },
      });
    },
  };
}

test("requires a tag matching the package version", (t) => {
  const { check } = fixture(t);
  for (const [type, name] of [
    ["branch", "main"],
    ["tag", "v9.9.9"],
  ]) {
    const result = check(type, name);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /must run from tag v1\.2\.3/);
  }
});

test("requires the version tag to point at the checked-out commit", (t) => {
  const { git, check } = fixture(t);
  git("tag", "v1.2.3");
  const valid = check("tag", "v1.2.3");
  assert.equal(valid.status, 0, valid.stderr);
  git("commit", "--allow-empty", "-qm", "next");
  const stale = check("tag", "v1.2.3");
  assert.equal(stale.status, 1);
  assert.match(stale.stderr, /does not point at the checked-out commit/);
});
