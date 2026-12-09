# Releasing pi-pele

A release uses a reviewed commit on `main`, a dated changelog section, and an immutable `v<version>` tag. The first publication registers the package name manually. Later releases use stage-only npm trusted publishing: a tag alone cannot make the package installable.

## Prepare and check the package

1. Set the version in `package.json` and `package-lock.json` with `npm version <version> --no-git-tag-version` if it is not already set.
2. Move the release notes from `## [Unreleased]` to `## [<version>] - YYYY-MM-DD` in `CHANGELOG.md`. Leave the unreleased heading in place.
3. Run the checks and test the actual archive from an empty install:

   ```sh
   version=$(node -p 'require("./package.json").version')
   dest=$(mktemp -d)
   npm ci && npm run check && node scripts/extract-release-notes.ts "$version" &&
     npm pack --pack-destination "$dest" &&
     node scripts/check-packed-cli.mjs "$dest/pi-pele-$version.tgz"
   ```

4. Review the release PR, merge it when CI passes, and confirm the exact merged commit and its CI result. Build and verify a fresh tarball from that commit before publication.

## First publication

- Register `pi-pele` manually from the verified tarball using `npm publish <tarball> --access public --provenance=false` with two-factor authentication. Use a short-lived credential from a secret store; never save it to a file. Only the bootstrap omits provenance.
- Verify the registry version and tarball shasum, then install from the registry and exercise the CLI and Pi skill. Revoke the bootstrap credential.
- To record the first release, disable `publish.yml` and confirm it is disabled **before** pushing the signed version tag. Create the GitHub Release from that version’s changelog section, re-enable the workflow, and verify no staging run was triggered for the already-published version.

## Subsequent releases

Before the first automated release, configure the npm trusted publisher for this repository and the `publish.yml` workflow. Permit **staged publishing only**. Configure it close to the first tag so the unused trust relationship does not expire.

Push a signed annotated `v<version>` tag at the approved commit. The workflow rejects a mismatched tag or empty release notes, checks the package without Actions caches, and installs the tarball before passing it to the staging job. Only that job has OIDC permission.

After npm accepts the stage, the workflow creates the GitHub Release. Approve the staged version with two-factor authentication on npmjs.com, then verify the registry serves the expected version and shasum. Until approval, a GitHub Release can exist without an installable npm version.

Never move or reuse a pushed release tag.
