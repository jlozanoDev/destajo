# AGENTS.md

desTajo (formerly NotiJira) is a single-window Electron app that watches Jira and notifies the user when they are mentioned in a comment, plus a "copy task to Markdown" flow with optional GitLab/GitHub MR/PR diffs and a local bug inbox. The app is built with **electron-vite** (Vite), styled with **Tailwind CSS v4**, and organized as **Clean Architecture** layers with typed IPC contracts through `contextBridge`.

This file is the portable contract. `.opencode/instructions.md` holds the architecture map, the IPC contract, and the known traps; restart OpenCode after editing it.

## Commands

| Task | Command |
| --- | --- |
| Development (HMR) | `npm run dev` |
| Preview the production build | `npm start` |
| Build | `npm run build` |
| Type check | `npm run typecheck` |
| All Vitest projects | `npm test` |
| Unit tests | `npm run test:unit` |
| Integration tests | `npm run test:integration` |
| Coverage with gates | `npm run test:coverage` |
| End-to-end tests | `npm run test:e2e` (builds first, then Playwright) |
| Package unpacked | `npm run pack` |
| Build installers | `npm run dist` |
| Serve `dist/` for the updater | `npm run serve:dist` (`PORT`, default 8080) |
| Regenerate icons | `npx electron scripts/make-icon.js` |

The legacy regression scripts are plain Node + `assert` and still gate the areas they cover:

| Script | Covers |
| --- | --- |
| `npm run check:adf` | ADF→Markdown converter (13 assertions) |
| `npm run check:copy` | Copy flow against a fake Jira, GitLab and GitHub (55 assertions) |
| `npm run check:renderer` | Renderer GitLab comboboxes (27 assertions) |
| `npm run check:search` | Jira search combobox (10 assertions) |
| `npm run check:bugs` | Bug capture, storage and tray (45 assertions) |
| `npm run check:tasks` | Task list, task detail modal, copy flows and task metadata (8 assertions) |
| `npm run check:rename` | User data migration (7 assertions) |
| `npm run check:updater` | Updater button (10 assertions) |
| `npm run check:updater-ui` | Updater panel in Settings (5 assertions) |
| `npm run check:version` | Version shown in the "Acerca de" panel (3 assertions) |
| `npm run check:settings` | Settings connection buttons (7 assertions) |

There is no `npm test` for the legacy scripts, no linter, and no framework other than Vitest and Playwright. Everything else is verified by running the app.

## Layout

| Path | Role |
| --- | --- |
| `src/main/index.js` | Composition root: window, tray, updater, IPC registration. No business rules. |
| `src/preload/index.ts` | Typed `contextBridge` for the main window |
| `src/preload/capture.ts` | Minimal typed `contextBridge` for the capture window |
| `src/renderer/` | UI: `index.html`, `renderer.js`, `styles.css`, `env.d.ts` |
| `src/renderer/capture/` | Standalone capture window: `index.html`, `capture.js`, `capture.css` |
| `src/shared/contracts/` | Typed IPC contracts (`ipc.ts`, `api.ts`) shared by main, preload and renderer |
| `src/domain/entities/` | Pure rules: no Electron, Node.js, filesystem, network or UI imports |
| `src/application/ports/` | Interfaces the use cases need from the outside world |
| `src/application/use-cases/` | Application services: one class per behavior, `execute(...)` |
| `src/application/services/` | Small application services shared by several use cases |
| `src/interface-adapters/ipc/` | IPC controllers: translate between the channel map and the use cases |
| `src/frameworks/drivers/` | Concrete drivers: JSON repositories, Jira/GitLab/GitHub API clients |
| `src/frameworks/electron/` | Electron adapters: clipboard, global shortcut, environment |
| `adf.js` | Atlassian Document Format → Markdown converter (root level, bundled into the main chunk) |
| `assets/` | `icon.ico`, `icon.png`, and the `destajo.svg` source |
| `scripts/` | Update server, icon generators and the `check-*` regression scripts |
| `scripts/test-support/` | `electron-stub.js` and `renderer-stub.js`, used only by the checks |
| `tests/unit/` | Vitest unit tests: entities, use cases and adapters with doubles |
| `tests/integration/` | Vitest integration tests: clients and persistence against isolated state |
| `tests/e2e/` | Playwright Electron end-to-end tests |
| `odd/tasks/` | Feature documents holding the specs the assertions encode |

## Architecture rules

The dependency direction never turns back:

```
domain  ←  application  ←  interface-adapters  ←  frameworks/drivers
```

- `src/domain/entities/*` is pure: functions and constants only, no imports from Node.js, Electron, the filesystem, the network or a UI framework.
- `src/application/use-cases/*` depends on domain entities and on the ports in `src/application/ports/*`, never on a concrete driver.
- `src/interface-adapters/ipc/*` is the only place that knows about an IPC channel; it translates and never throws across IPC.
- `src/frameworks/*` implements the ports.
- `src/main/index.js` wires the layers together. If a rule about Jira, GitLab, GitHub, the bug inbox or the configuration appears there, it belongs in the domain or in a use case.

Language and typing:

- The clean layers are **CommonJS with JSDoc types**, checked by `tsconfig.clean.json` (`checkJs`, strict). Do not convert them to ESM: the headless harness loads the main process through a CommonJS `electron` stub.
- `src/shared/contracts/*.ts` and `src/preload/*.ts` are **TypeScript**.
- A new IPC channel needs four edits together: the channel in `src/shared/contracts/ipc.ts`, the method in the matching preload, the handler in `src/interface-adapters/ipc/*` and the call site in the renderer. A capture-window-only channel belongs in `src/preload/capture.ts` and its own CSP.

## Hard rules

- Never enable `nodeIntegration` or disable `contextIsolation`. Renderer code reaches the main process only through `window.api` in `src/preload/index.ts`.
- The visible name is `desTajo` (lowercase `des`, capital `T`) in every surface: top-level `productName`, `build.productName`, `nsis.shortcutName`, window and tray text, notifications, docs. `name` in `package.json` and `appId` stay lowercase (`destajo`, `com.destajo.app`) because they are identifiers, not the written name.
- Anything shipped at runtime must be listed in `build.files` in `package.json` (currently `out/**/*`, `assets/**/*`, `package.json`). An unlisted runtime file is absent from the packaged app with no error.
- Treat all Jira and GitLab content as untrusted. Build DOM with `createElement` + `textContent`; never interpolate remote data into `innerHTML`.
- `shell.openExternal` stays restricted to `http:`/`https:` URLs validated in the main process.
- Jira, GitLab and GitHub tokens sit in plain text in `app.getPath('userData')/config.json`. Never log them, expose them outside password fields, or commit them. Send the GitLab token only to the configured GitLab URL and the GitHub token only to the configured GitHub URL.
- Keep the CSP in `src/renderer/index.html` working: no inline `<script>`, no remote script or style origins. `img-src 'self' data:` is required there and in the capture window; the capture window also needs `blob:` because its previews come from `URL.createObjectURL`.

## Tests

- Unit tests live in `tests/unit/` and use doubles: no filesystem, no network, no Electron.
- Integration tests live in `tests/integration/` and exercise the real drivers against isolated state: a temporary directory outside the worktree, or a local `http://127.0.0.1` server.
- End-to-end tests live in `tests/e2e/` and drive the built Electron application with Playwright.
- Write the test first and observe it fail before the implementation exists, then make it pass. A test that only asserts "the module loads" is not a test.
- The legacy `check:*` scripts stay green during and after the migration: they are the regression net for the flows that were not rewritten yet.

## Style

- Two-space indentation, single quotes, semicolons, CommonJS `require` in the clean layers.
- UI copy and user-facing strings are Spanish (`es-ES`) in a neutral register. Identifiers are English. New comments follow the language of the file's existing comments.
- No new dependency without a stated reason: `electron-updater` is the only runtime dependency.

## Definition of done

- `node --check` passes for every touched JavaScript file.
- `npm run typecheck` passes.
- The applicable `npm run test:*` projects and `npm run check:*` scripts pass.
- `npm run test:coverage` passes its thresholds for the clean layers.
- `npm run build` produces `out/main`, `out/preload` and `out/renderer`; `npm run pack` produces a runnable app.
- `npm start` opens the window; settings accept base URL and token, "Probar conexion" succeeds, and the mention list renders.
- No secret, absolute local path, or `node_modules`/`dist`/`out` content in the diff.
