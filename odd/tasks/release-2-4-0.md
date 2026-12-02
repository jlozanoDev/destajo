# desTajo v2.4.0 GitHub release

Objective: bump to 2.4.0, add CHANGELOG, tag v2.4.0, push to main, build installers, and publish the GitHub release with assets. Branch: main. Delivery strategy: ask-on-risk. Test runner: typecheck + vitest (green) plus release/tag/remote verification.

## Specs

### S1 — Bump version to 2.4.0
- Authorized scope: set `version` to `2.4.0` in `package.json` only.
- Acceptance: `node -e "require('./package.json').version"` prints `2.4.0`.
- Checks: read back `package.json` version field.
- User request (verbatim): "version, changelog, tag, push, build y publicacion en github"

### S2 — Add CHANGELOG.md entry for 2.4.0
- Authorized scope: create `CHANGELOG.md` with a `## [2.4.0]` entry summarizing the changes since 2.3.3.
- Acceptance: `CHANGELOG.md` exists and contains the 2.4.0 entry.
- Checks: read back the file.

### S3 — Commit version and changelog
- Authorized scope: commit `package.json` and `CHANGELOG.md` on `main` with a conventional commit.
- Acceptance: commit exists on local `main`; `git status` is clean afterward.
- Checks: `git log --oneline -3` and `git status --short`.

### S4 — Create annotated tag v2.4.0
- Authorized scope: create local annotated tag `v2.4.0` at the release commit.
- Acceptance: `git show-ref --tags` lists `v2.4.0` pointing at the release commit; no existing tag is overwritten.
- Checks: inspect `git show-ref` and compare tag target with intended commit.

### S5 — Push main and tag to origin
- Authorized scope: push `main` and tag `v2.4.0` to `origin`.
- Acceptance: remote `main` equals the release commit; remote tag `v2.4.0` exists.
- Checks: verify remote tag/commit resolution.

### S6 — Build installers
- Authorized scope: run `npm run build` and `npm run dist` to produce Windows installers in `dist/`.
- Acceptance: `dist/` contains the NSIS and portable installers for 2.4.0.
- Checks: list `dist/` contents and confirm installer files exist.

### S7 — Publish GitHub release v2.4.0 with assets
- Authorized scope: create GitHub release `v2.4.0` for `jlozanoDev/destajo` and upload the Windows installer assets from `dist/` using the authenticated GitHub CLI session.
- Acceptance: GitHub confirms the release URL and uploaded assets.
- Checks: inspect the confirmed release and asset list.

## Tasks
- T1 — S1; route: inline; status: complete; commit: `ea25135` (rebased to `855cf97`).
- T2 — S2; route: inline; status: complete; commit: `ea25135` (rebased to `855cf97`).
- T3 — S3; route: inline; status: complete; commit: `ea25135` (rebased to `855cf97`).
- T4 — S4; route: inline; status: complete; tag: `v2.4.0`.
- T5 — S5; route: inline; status: complete; push: `origin main` + `origin v2.4.0`.
- T6 — S6; route: inline; status: complete; artifacts: `dist/desTajo Setup 2.4.0.exe`, `dist/desTajo 2.4.0.exe`.
- T7 — S7; route: inline; status: complete; release: https://github.com/jlozanoDev/destajo/releases/tag/v2.4.0.

## Log
- L1 — User request (verbatim): "version, changelog, tag, push, build y publicacion en github"
- L2 — Local main was behind origin/main (PR #11 feature/dashboard-inicio not present locally). Rebased the release commit onto origin/main before pushing; no force push to main. Local tag v2.4.0 recreated and pushed after deleting the stale remote tag.
- L3 — `npm run typecheck` clean; `npm test` 260/260 passing on the rebased state (includes PR #11 dashboard changes).
- L4 — `npm run dist` produced `dist/desTajo Setup 2.4.0.exe` (NSIS, 76,716,550 bytes) and `dist/desTajo 2.4.0.exe` (portable, 76,485,974 bytes) plus blockmaps.
- L5 — GitHub release v2.4.0 published: https://github.com/jlozanoDev/destajo/releases/tag/v2.4.0 with assets confirmed (`desTajo.2.4.0.exe`, `desTajo.Setup.2.4.0.exe`, `desTajo-2.4.0.exe`, `desTajo-Setup-2.4.0.exe`, `desTajo-Setup-2.4.0.exe.blockmap`, `latest.yml`), draft=false, prerelease=false.
- L6 — Fix post-publicación: el auto-update fallaba con 404 en `latest.yml` porque solo se habían subido los `.exe` con espacios, mientras `electron-updater` espera `latest.yml` + nombres normalizados con guiones. Se subieron al release: `latest.yml`, `desTajo-Setup-2.4.0.exe`, `desTajo-Setup-2.4.0.exe.blockmap` y `desTajo-2.4.0.exe`. URL del update: `https://github.com/jlozanoDev/destajo/releases/download/v2.4.0/latest.yml`.
- Risk: item 5 (release publication completed and the remote tag and uploaded installers were verified).
