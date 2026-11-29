# Electron + Clean Architecture modernization

Objective: migrate desTajo from a source-loaded CommonJS Electron application to an electron-vite build with Tailwind CSS, typed contextBridge contracts, Clean Architecture boundaries, and automated unit, integration, and Electron E2E tests.
Branch: `feat/modernize-electron-clean-architecture`. Delivery strategy: `exception-ok` for this explicitly requested complete refactor; work-unit commits only, with no push or pull request in scope. Test runner: Vitest plus Playwright Electron, retaining the existing `check:*` regression scripts during migration.

## Specs

### S1 — Vite and electron-vite

The application must use `electron-vite` as the build tool.

- Quote: "Configura el proyecto para utilizar Vite de forma integral. Define las entradas independientes para el proceso principal (`main`), el script de puente (`preload`) y la interfaz de usuario (`renderer`)."
- Quote: "Asegura la recarga en caliente (HMR) y una compilación optimizada, manteniendo separadas las dependencias de Node.js y el navegador."

Acceptance criteria:

- `main`, `preload`, and `renderer` are independent build entries with isolated environments.
- Development reloads the renderer through HMR and restarts or reloads the main process safely.
- The production build emits optimized artifacts consumed by `electron-builder`.
- Node.js and Electron dependencies are not bundled into the browser renderer.
- The existing packaged application continues to start from the built entry point.

### S2 — Tailwind CSS renderer

Tailwind CSS must be integrated in the renderer layer.

- Quote: "Configura Tailwind CSS en la capa de interfaz de usuario (`renderer`) para estilizar componentes de forma moderna, limpia y responsive, asegurando que las directivas de Tailwind se compilen correctamente mediante Vite."

Acceptance criteria:

- Tailwind compiles through the official Vite plugin.
- Renderer components use Tailwind utilities and theme tokens for the modernized shell and reusable controls.
- Existing CSP rules remain valid: no remote script or style origins and no inline script execution.
- The renderer remains responsive and preserves current user-visible flows.

### S3 — Clean Architecture layers

Business logic must be independent of infrastructure, UI frameworks, and Electron APIs.

- Quote: "Desacopla por completo la lógica de negocio de los detalles de infraestructura, frameworks de UI y APIs de Electron."
- Quote: "**Capas:** Domain (entidades puras), Use Cases (interactores), Interface Adapters (controladores y adaptadores IPC) y Frameworks & Drivers (Electron, Vite, Tailwind, SQLite)."

Acceptance criteria:

- Domain entities contain no Electron, Node.js, filesystem, network, or UI-framework imports.
- Use cases depend on domain types and ports rather than concrete drivers.
- IPC controllers translate between typed contracts and use cases.
- Framework and driver implementations satisfy the application ports.
- The main process acts as a composition root and contains no hidden business rules.

### S4 — Typed IPC and contextBridge

All main-to-renderer communication must use typed contracts through `contextBridge`.

- Quote: "Toda comunicación entre `main` y `renderer` debe pasar estrictamente por contratos tipados a través de `contextBridge`."

Acceptance criteria:

- Channel names, request payloads, responses, and errors are declared in shared TypeScript contracts.
- The preload exposes only the contracted API surface through `contextBridge`.
- The capture window keeps its own minimal bridge.
- The renderer has no direct Node.js, filesystem, network, or Electron module access.

### S5 — Repository governance

Repository instructions must describe the new deterministic development standard.

- Quote: "Modifica o actualiza los archivos de gobierno del repositorio (`AGENTS.md` y ficheros de instrucciones) para reflejar las nuevas reglas arquitectónicas, el uso de Vite, Tailwind y la estructura de directorios, garantizando que futuras interacciones de desarrollo o agentes mantengan este estándar de forma determinista."

Acceptance criteria:

- `AGENTS.md`, `.opencode/instructions.md`, and user-facing README documentation describe the architecture, commands, dependency rules, and verification workflow.
- The instructions identify the correct entry points and prohibit dependency-direction violations.

### S6 — Automated test suite

The repository must contain an automated test suite.

- Quote: "Diseña e implementa una suite de pruebas automatizadas:"
- Quote: "**Tests Unitarios:** Para Casos de Uso y Entidades (aislados con dobles de prueba/mocks)."
- Quote: "**Tests de Integración / E2E:** Para validar canales IPC, adaptadores y persistencia utilizando herramientas compatibles (como Vitest o Playwright)."
- Quote: "Cobertura de caminos felices, manejo de errores y casos borde."

Acceptance criteria:

- Vitest unit tests cover domain entities and use cases with test doubles.
- Vitest integration tests cover IPC adapters and file-backed persistence against isolated temporary state.
- Playwright launches the built Electron application and validates the main window, bridge availability, and a representative user flow.
- Tests cover successful outcomes, handled failures, and edge cases.
- Existing `check:*` scripts remain green during and after the migration.

### S7 — Deferred SQLite migration

SQLite is explicitly deferred and must not block the architecture migration.

- Quote: "La migracion a sql lite se puede hacer despues?"

Accepted decision: preserve the current `config.json` and `bugs/<id>/` storage formats in this feature, behind repository ports. A future SQLite adapter and migration may implement the same ports without changing domain or use cases.

### S8 — Validated external links

Every external URL that the application opens must be validated before it reaches the operating system.

- Quote: "No, corrigelo" — the user, answering the reported gap in the notification click path.
- Quote (repository rule, `AGENTS.md`): "`shell.openExternal` stays restricted to `http:`/`https:` URLs validated in the main process."

Acceptance criteria:

- Clicking a desktop notification never opens a URL whose scheme is not `http` or `https`.
- The application has a single place where `shell.openExternal` is called, and the URL is validated there.
- The `shell:openExternal` channel keeps answering `true` or `false` exactly as before.

### S9 — The operating system is reached through one adapter

The raw Electron shell must not reach the application code: every effect on the operating system goes through a port that decides what is allowed.

- Quote: "Mete tambien openPath detras de un port" — the user, asking for the folder opening to follow the same door as the links.
- Quote (repository rule, `AGENTS.md`): "The dependency direction never turns back" and "`src/main/index.js` wires the layers together. If a rule about Jira, GitLab, GitHub, the bug inbox or the configuration appears there, it belongs in the domain or in a use case."

Acceptance criteria:

- The application has a single place where `shell.openPath` is called, and it refuses any folder outside the root of the bug inbox.
- Opening the folder of a bug is a use case, not an inline function in the composition root.
- The `bugs:openFolder` channel keeps answering `{ ok: true }` when the folder was opened and `{ ok: false, error }` when it was not.

## Tasks

| ID | Specs | Route | Description | Status | Commit / evidence |
| --- | --- | --- | --- | --- | --- |
| T1 | S1 | inline | Add electron-vite configuration, three entries, scripts, output layout, and electron-builder integration. | done | `9d4c859` — build green, 10/10 legacy checks green, `npm run pack` green, packaged `app.asar` contains `out/main`, `out/preload`, `out/renderer` and `assets` |
| T2 | S4 | inline | Add shared typed IPC contracts and migrate the main and capture preload bridges. | done | `4888df2` — `npm run typecheck` green, build green, `check:copy` 55/55, `check:bugs` 45/45, `check:updater-ui` 5/5, `check:version` 3/3 |
| T3 | S3 | inline | Extract domain entities, application ports, and use cases with unit tests. | done | configuration, bug inbox, Git provider and Jira slices — 123 Vitest unit tests, 56 Vitest integration tests, 10/10 legacy checks, typecheck and build green |
| T4 | S1, S3, S4 | inline | Extract interface adapters and framework drivers, then reduce the main process to a composition root. | done | nine IPC adapters (configuration, bug inbox, Git providers, Jira, copy, clipboard, notifications, shell, updater), the copy-flow and desktop-services verticals, and `src/main/index.js` down from 1227 to 495 lines — 222 Vitest tests, 10/10 legacy checks, typecheck, build, coverage and 8/8 Playwright green |
| T5 | S2 | inline | Integrate Tailwind CSS v4 and modernize renderer components while preserving CSP and flows. | done | `@tailwindcss/vite` plugin, `@theme static` tokens, 22 reusable controls rewritten with `@apply`, responsive shell utilities — build green, 10/10 legacy checks green, Playwright asserts the theme tokens and the narrow layout |
| T6 | S6 | inline | Add Vitest unit and integration projects, doubles, isolated persistence fixtures, and coverage gates. | done | unit and integration projects, 9 IPC adapter integration tests, 7 Electron adapter unit tests, `npm run test:coverage` with thresholds — 77.73% statements, 65.39% branches, 82.22% functions, 79.74% lines |
| T7 | S6 | inline | Add Playwright Electron E2E configuration and representative end-to-end flows. | done | `playwright.config.mts` and 8 Electron tests: window, bridge, hermetic profile, theme tokens, narrow layout, settings modal and bug capture — 8/8 green |
| T8 | S5 | inline | Update AGENTS.md, .opencode/instructions.md, and README.md for the new architecture and commands. | done | `AGENTS.md`, `.opencode/instructions.md` and `README.md` describe the electron-vite commands, the clean architecture layers, the typed IPC contract, the Tailwind tokens and the new test suites |
| T9 | S1, S2, S3, S4, S5, S6 | inline | Run typecheck, complete test suites, existing checks, production build, package, and manual smoke verification. | done | typecheck green over the three TypeScript projects and the JSDoc clean layers, 222 Vitest tests, 10/10 legacy checks (182 assertions), coverage 84.33% statements / 70.88% branches / 88.39% functions / 86.74% lines, build and pack green, and the packaged binary smoke-launched with an isolated profile — 12 work-unit commits on the branch, no push and no pull request |
| T10 | S8 | inline | Validate every external URL through a single door before it reaches the operating system. | done | `ElectronShellPort` owns the rule, the notifier and the IPC channel share it, 2 new tests pin the rejection of unsafe URLs — 224 Vitest tests, 10/10 legacy checks, typecheck, build, coverage 85.16% statements and 8/8 Playwright green |
| T11 | S9 | inline | Put `shell.openPath` behind a port and turn the folder opening into a use case. | done | `ElectronShellPort.openPath` only opens folders inside the bug inbox root, `OpenBugFolder` replaces the inline function of the composition root, 6 new tests pin the containment and the refused opening — 230 Vitest tests, 10/10 legacy checks, typecheck, build, coverage 85.96% statements and 8/8 Playwright green |

Route declaration: all units run inline because each unit depends on the shared contracts and composition seams established by the preceding unit; no two independent units have disjoint, concurrently writable surfaces. The read-only mapping delegation was attempted but unavailable in this runtime, so the parent used the repository CodeGraph index plus bounded reads and recorded the evidence in this document.

Delivery forecast: more than 400 authored changed lines. The complete refactor is explicitly authorized as `exception-ok`; commits remain reviewable work units and no push or pull request is implied.

## Log

### L1 — 2026-11-28 — Original request

Actúa como un Arquitecto de Software Senior y Tech Lead especializado en Clean Architecture, tooling moderno (Vite), estilos (Tailwind CSS), testing automatizado y aplicaciones de escritorio con Electron. Tu objetivo es refactorizar la aplicación actual para modernizar su stack tecnológico y su estructura:

1. **Migración a Vite (`electron-vite`):**
   - Configura el proyecto para utilizar Vite de forma integral. Define las entradas independientes para el proceso principal (`main`), el script de puente (`preload`) y la interfaz de usuario (`renderer`).
   - Asegura la recarga en caliente (HMR) y una compilación optimizada, manteniendo separadas las dependencias de Node.js y el navegador.

2. **Integración de Tailwind CSS:**
   - Configura Tailwind CSS en la capa de interfaz de usuario (`renderer`) para estilizar componentes de forma moderna, limpia y responsive, asegurando que las directivas de Tailwind se compilen correctamente mediante Vite.

3. **Clean Architecture y Aislamiento en Electron:**
   - Desacopla por completo la lógica de negocio de los detalles de infraestructura, frameworks de UI y APIs de Electron.
   - **Capas:** Domain (entidades puras), Use Cases (interactores), Interface Adapters (controladores y adaptadores IPC) y Frameworks & Drivers (Electron, Vite, Tailwind, SQLite).
   - Toda comunicación entre `main` y `renderer` debe pasar estrictamente por contratos tipados a través de `contextBridge`.

4. **Actualización de Documentación y Directrices (`AGENTS.md` / `instructions`):**
   - Modifica o actualiza los archivos de gobierno del repositorio (`AGENTS.md` y ficheros de instrucciones) para reflejar las nuevas reglas arquitectónicas, el uso de Vite, Tailwind y la estructura de directorios, garantizando que futuras interacciones de desarrollo o agentes mantengan este estándar de forma determinista.

5. **Implementación de Suite de Tests Completa:**
   - Diseña e implementa una suite de pruebas automatizadas:
     - **Tests Unitarios:** Para Casos de Uso y Entidades (aislados con dobles de prueba/mocks).
     - **Tests de Integración / E2E:** Para validar canales IPC, adaptadores y persistencia utilizando herramientas compatibles (como Vitest o Playwright).
   - Cobertura de caminos felices, manejo de errores y casos borde.

Analiza el estado actual de la aplicación, aplica la refactorización completa a Clean Architecture con Vite y Tailwind, actualiza la documentación del proyecto y añade la suite de tests correspondiente.

### L2 — 2026-11-28 — Persistence decision

La migracion a sql lite se puede hacer despues?

Decision recorded: SQLite is deferred. The current storage formats are preserved behind repository ports so a later adapter can migrate without touching domain or use cases.

### L3 — 2026-11-28 — Implementation authorization

Ha habido cambios en el codigo pero implementa

### L4 — 2026-11-28 — Baseline reconciliation

The repository was clean on `main`, but the committed baseline had advanced from v2.2.3 to v2.2.5. The current baseline includes updater download progress from commit `27a9197` and must be preserved. The feature branch was created from that current baseline.

### L5 — 2026-11-28 — Mapping delegation fallback

The required read-only mapping delegation could not run: `gentle-ai-explore` failed because its configured model variant was unavailable, and the runtime denied the fallback `explore` subagent. The parent continued with the repository-local CodeGraph index and bounded source reads. This fallback is explicit and does not claim delegated verification.

### L6 — 2026-11-28 — T1 and T2 evidence

T1 moved the application to `src/main`, `src/preload` and `src/renderer`, added `electron.vite.config.ts`, and repointed `electron-builder` at `out/**/*`. The packaged `app.asar` was inspected to confirm the three build entries and the runtime assets are present. T2 introduced `src/shared/contracts` with a typed channel map, converted both preload bridges to TypeScript, and added the renderer `window.api` declaration. Native receipt-driven development is disabled for this clone, so no native review consent was requested; functional verification stays inline per the user's standing preference.

### L7 — 2026-11-28 — Clean Architecture extraction strategy

The clean layers are written as CommonJS modules with JSDoc types and are checked by `tsconfig.clean.json` (`checkJs` enabled, strict mode). The reason is concrete: the headless regression harness loads the main process through a CommonJS `electron` stub, and the application itself ships as CommonJS. Mixing an ESM-only domain layer into that pipeline would break the existing checks without adding safety. The typed surface that the request calls for — the IPC contracts and the preload bridges — is real TypeScript, and the JSDoc layers are type checked against those same contracts.

The first extracted vertical is configuration: `src/domain/entities/config.js` (pure URL and accelerator rules), `src/application/ports/config-repository.js` (repository, shortcut and environment ports), `src/application/use-cases/config-use-cases.js` (`GetConfig`, `SaveConfig`), `src/frameworks/drivers/json-config-repository.js`, `src/frameworks/electron/electron-shortcut-port.js`, `src/frameworks/electron/electron-app-environment.js` and `src/interface-adapters/ipc/config-handlers.js`. The main process now wires those pieces instead of owning the rules.

Observed behavior preserved by the extraction: an invalid GitLab URL is rejected without touching the stored settings, a partial payload keeps the stored hotkey and autostart preference, a failed global shortcut registration stores the previous accelerator and reports `hotkeyError`, and a failed write restores the previously registered shortcut. The stored GitLab credentials are cleared when the payload leaves the GitLab URL empty, which is the behavior the current implementation already had.

### L8 — 2026-11-28 — Bug inbox vertical

The second extracted vertical is the bug inbox. `src/domain/entities/bug.js` owns the rules (identifier and file patterns, link classification, note normalization, limits, Markdown rendering), `src/domain/entities/issue.js` owns the Jira key rules shared with the search slice, and `src/domain/entities/datetime.js` owns the shared date formatting. `src/application/ports/bug-repository.js` declares the storage and clipboard ports, `src/application/use-cases/bug-use-cases.js` holds the thirteen use cases, `src/application/services/issue-context.js` remembers the last issue opened in the copy flow, `src/frameworks/drivers/json-bug-repository.js` keeps the `bugs/<id>/nota.json` layout, `src/frameworks/electron/electron-clipboard-port.js` owns clipboard access, and `src/interface-adapters/ipc/bug-handlers.js` translates the seventeen IPC channels into use case calls.

The main process lost the whole bug block: the folder helpers, the note normalizer, the image handling, the Markdown builder, the draft handlers and the seventeen `ipcMain.handle` registrations are now composed from the layers instead.

Test-first exception, recorded explicitly: this unit is an extraction of behavior that was already pinned by the 45 legacy `check:bugs` assertions, so the new Vitest suites are characterization tests of the extracted units rather than RED-first specifications. The observed evidence is that the legacy suite stayed green across the extraction and the new suites pin the same rules at unit level (42 unit tests) and storage level (9 integration tests against an isolated temporary inbox).

Behavior worth remembering: the folder name is the authoritative identifier, so a hand edited `nota.json` cannot redirect a write; a bug moves to `created` only with a Jira key, and reopening it to `new` clears that key and its timestamp; the image count is capped at 20 and the size at 10 MB; the capture draft is deleted instead of stored when it is empty.

### L9 — 2026-11-28 — Git providers vertical and a real contract defect

The third extracted vertical is the GitLab and GitHub providers. `src/domain/entities/git-provider.js` owns the payload mapping, the selection validation and the Markdown rendering of the comparison; `src/application/ports/provider-client.js` declares the client ports; `src/frameworks/drivers/gitlab-client.js` and `src/frameworks/drivers/github-client.js` implement the REST calls (they keep the redirect rejection that prevents the token from being forwarded); `src/application/use-cases/provider-use-cases.js` holds the eight use cases; and `src/interface-adapters/ipc/provider-handlers.js` translates the six channels. The main process no longer contains a single GitLab or GitHub endpoint.

Defect found and fixed while aligning the contracts: the renderer read `repo.full_name` while the main process has always answered with the contracted `repo.fullName`. The GitHub repository list therefore showed only the bare repository name and the branch lookup rejected the value because it is not in `owner/repo` form. The renderer now reads `fullName`, the TypeScript contract `GitHubRepository` was corrected to the payload that really travels (`id`, `name`, `fullName`, `owner`, `defaultBranch`, `htmlUrl`), and `check:copy` pins both facts so the mismatch cannot come back.

Test-first exception, as in L8: the provider behavior was already pinned by the legacy copy-flow checks, so the new Vitest suites characterize the extracted units (24 unit tests and 10 integration tests against a local HTTP server).

Gotcha worth remembering: `normalizeGitHubBaseUrl` returns the public API when the URL is empty, so the GitHub client never fails with "Falta la URL de GitHub"; the integration test asserts the token and the HTTPS rules instead, because an empty URL would send a real request to `api.github.com`.

### L10 — 2026-11-28 — Tailwind CSS v4 in the renderer

Tailwind is wired through the official plugin (`@tailwindcss/vite` in the renderer environment of `electron.vite.config.ts`). The design tokens of the application were published as Tailwind theme tokens with `@theme static`, so `bg-surface`, `text-primary`, `border-border` and the rest are real Tailwind utilities, and the existing CSS variables keep working as aliases. The stylesheet was moved into `@layer components` and twenty-two reusable controls (buttons, cards, badges, tabs, inputs, combos, provider tabs, chips, the modal shell and the settings cards) now declare their own styling with `@apply`, keeping every measured value identical to the previous hand-written CSS. The shell owns its spacing with Tailwind utilities in the markup, so the padding and the wrapping respond to the window width.

Two decisions worth remembering. The responsive breakpoint is `lg` (1024px), not `sm` (640px): the main window has `minWidth: 720`, so a `sm` variant would have been permanently active and the narrow layout unreachable. And the Tailwind scanner also reads plain words, so `filter`, `blur` and `visible` were emitted as utilities because they appear in `data-filter` attributes and in comments; they are harmless (the `filter` utility resolves to no filter at all) but the generated CSS is bigger than the list of utilities actually used.

The CSP was not touched: no inline script, no remote origins, and the compiled stylesheet is still a local asset.

### L11 — 2026-11-28 — Playwright Electron suite and the profile isolation trap

`playwright.config.mts` and `tests/e2e/app.spec.js` add the end-to-end layer: Playwright launches the built application (`out/main/index.js`), checks the window title, the contracted bridge and the absence of Node.js in the renderer, asserts that the Tailwind theme tokens reach the shell, resizes the window to prove the narrow layout, walks the settings modal and captures a bug in the capture window until it appears in the inbox. Eight tests, all green, in about fifteen seconds.

The trap found on the first run is worth keeping: `--user-data-dir` isolates `app.getPath('userData')`, but it does NOT isolate the legacy NotiJira migration, whose source is `app.getPath('appData')`. On Windows that path comes from the operating system, not from `process.env.APPDATA`, so overriding the environment variable changed nothing. The first run therefore copied the real configuration and the real bug inbox into the temporary profile and the application started polling the real Jira instance with the real token. The harness now writes the `.renamed-from-notijira` marker in the isolated profile before launching, which makes the migration a no-op, and a test asserts that the application starts with no configuration and no bugs. Lesson: an application that migrates a legacy profile needs an explicit test hook, because isolating the current profile is not enough.

### L12 — 2026-11-28 — Repository governance

`AGENTS.md` is now the portable contract: the electron-vite commands, the layout of the new directories, the dependency direction, the CommonJS with JSDoc decision for the clean layers, the hard rules (context isolation, CSP, token handling, the `build.files` whitelist), the test strategy and the definition of done. `.opencode/instructions.md` keeps the deep map: the runtime shape, the typed channel table, the configuration and Jira fallback chains, the GitLab and GitHub rules, the bug inbox invariants, the notification shape and the traps that the previous sessions paid for. `README.md` explains the new scripts, the new structure and the Clean Architecture direction to the users of the application, and states that the SQLite migration is still pending behind the repository ports.

### L13 — 2026-11-28 — Coverage gates and the IPC adapters under test

The acceptance criterion that asked for integration tests over the IPC adapters had no coverage: every adapter was at zero. `tests/integration/ipc-handlers.test.js` now registers the three adapters against a fake `ipcMain` and calls the channels the way the renderer calls them: it checks the seventeen bug channels, the six provider channels and the two configuration channels, the `{ ok: true, ... }` and `{ ok: false, error }` shapes, the payload with `config` and `search`, the plain configuration payload, and the rule that a failing use case never rejects across IPC. `tests/unit/electron-adapters.test.js` covers the three Electron drivers that were still dark: the shortcut port (including the restore of the previous accelerator when the new one cannot be registered), the clipboard port and the app environment (the autostart entry only exists in a packaged application).

`npm run test:coverage` runs the suite with the v8 provider over the clean layers and fails when the thresholds are not met: 70% statements, 60% branches, 75% functions and 70% lines. The measured coverage after this unit is 77.73% statements, 65.39% branches, 82.22% functions and 79.74% lines.

### L14 — 2026-11-28 — The Jira vertical and the state of the composition root

The fourth extracted vertical is Jira, the last one that carried real business logic inside the main process. `src/domain/entities/adf-mentions.js` owns the pure ADF traversal that decides whether a comment mentions the current user; `src/domain/entities/notification.js` owns the notification shape (`<issueId>:<commentId>`) and the ordering; `src/domain/entities/issue.js` keeps the shared copy fields; `src/application/ports/jira-client.js` declares the client port; `src/application/services/issue-copy-cache.js` remembers the last issue opened in the copy flow; `src/application/use-cases/jira-use-cases.js` holds the five use cases; `src/frameworks/drivers/jira-client.js` implements the REST calls (v3 with the v2 fallback, the 429 backoff capped at 30 s and the `status` carried on the thrown error); and `src/interface-adapters/ipc/jira-handlers.js` translates the four channels.

Two decisions worth remembering. The four channels were already declared in the typed contract, so the extraction needed no change in `src/shared/contracts/ipc.ts`: a vertical that reuses the existing typed surface does not have to reopen it. And the search use case answers with a soft error beside the results (`La tarea CLIN-9 no existe; se busca por texto.`) instead of failing the whole channel, because the renderer shows the empty result and the hint together.

`src/main/index.js` fell from 1227 to 656 lines. What is left there is the composition root plus six channels: `app:version`, `copy:issue`, `clipboard:writeText`, `shell:openExternal`, `notify` and `updater:check`. Those six are the next unit (the copy flow, the notifier and the updater), and until they are extracted the main process is still a composition root in name only.

The verification caught one real gap: the new Jira adapter was the only one of the four IPC adapters without an integration test, so it was reported at 0% coverage. `tests/integration/ipc-handlers.test.js` now registers it against the same fake `ipcMain` and covers the four channels, the payload shapes, the soft error of the search and the rule that a failing use case never rejects across IPC (15 tests in that file). The ports are typedef-only modules with no executable code, so they are now excluded from the coverage denominators instead of being reported as a false 0%.

Observed evidence for the whole unit: 123 Vitest unit tests, 56 Vitest integration tests, 10/10 legacy checks, `npm run typecheck` green, `npm run build` green, 8/8 Playwright Electron tests, and a coverage of 83.81% statements, 73.11% branches, 87.44% functions and 84.91% lines.

The worker that wrote the vertical never delivered its own summary: its session ended with a transport timeout ("Timed out waiting for response headers") after the files were already on disk. Nothing was lost except that narrative, because the parent reviewed the diff, ran the whole verification itself and committed the result as `50fb5cf`. A transport failure is not evidence about the code, and the evidence in this entry comes from the parent runs, not from the worker.

### L15 — 2026-11-29 — T4 closed: the main process is finally a composition root

The last five channels left inside `src/main/index.js` are now in their layers: `copy:issue` (the whole "copiar para OpenCode" flow), `clipboard:writeText`, `shell:openExternal`, `notify` and `updater:check`. `src/main/index.js` fell from 656 to 495 lines, and from 1227 at the start of the refactor: what is left is the composition root, the window, the tray, the capture window and `app:version`.

The copy flow became `src/domain/entities/issue-copy.js` (selection, provider choice, media collection, Markdown assembly, safe file names), `src/application/use-cases/copy-issue-use-cases.js` (the `CopyIssue` use case), `src/application/ports/file-system.js` plus `src/frameworks/drivers/node-file-system-port.js` (the file system), and `src/interface-adapters/ipc/copy-handlers.js` (the channel). The desktop services became `src/domain/entities/external-link.js` (the `http`/`https` rule), `src/application/ports/desktop-services.js` (notifier, shell and updater ports), three Electron adapters and four IPC handlers.

Two findings worth keeping. First, `mapLimit` was a driver-owned helper that the copy use case needed, which is a layering violation wearing a utility's clothes: it moved to `src/application/services/map-limit.js` and the Jira driver now re-exports it, so the frameworks layer may depend on the application layer without breaking the direction. Second, the legacy net caught a defect that no new test would have caught: the updater port captured `app.isPackaged` at module load, and the check flips it in hot, so the channel answered "Solo disponible en app empaquetada" while the app was packaged. The port now reads the state when it is used, through an injected getter.

`adf.js` needed JSDoc types because the domain imports it now and `tsconfig.clean.json` type-checks it: the converter gained typedefs and parameter annotations without a single behavior change (`check:adf` still 13/13).

Three delegated workers died with the same transport timeout ("Timed out waiting for response headers") while writing these units. Two of them had already left usable code on disk, and the third kept writing for a quarter of an hour after its session was reported as dead, overwriting the parent's copy of the same files. The parent's rule for the rest of this feature: a worker timeout is not evidence about the code, the files are the evidence, and the parent reviews and verifies them itself.

Observed evidence for the whole unit: 222 Vitest tests (43 new), 10/10 legacy checks (`check:copy` 55/55, `check:updater` 10/10, `check:adf` 13/13, `check:bugs` 45/45), `npm run typecheck` green, `npm run build` green, `npm run test:coverage` green at 84.33% statements, 70.88% branches, 88.39% functions and 86.74% lines, and 8/8 Playwright Electron tests.

Risk: none — the channels, their payloads and their response shapes do not change; `mapLimit` only changes its home and keeps its re-export, and `adf.js` only gains types. The behavior is pinned by the legacy nets and by the 43 new tests.

### L16 — 2026-11-29 — T9: the feature is closed with the verification, not with a summary of it

`npm run typecheck` green over the three TypeScript projects and the JSDoc clean layers. 222 Vitest tests across the unit and integration projects, 43 of them added by the last unit. The ten legacy `check:*` scripts green with their 182 assertions between them. `npm run test:coverage` green at 84.33% statements, 70.88% branches, 88.39% functions and 86.74% lines. `npm run build` green. `npm run pack` green, and `dist/win-unpacked/resources/app.asar` holds `out/main/index.js`, `out/preload/index.js`, `out/preload/capture.js`, the renderer bundle and the assets.

The smoke of the packaged binary: `desTajo.exe` was launched with an isolated `--user-data-dir` and the `.renamed-from-notijira` marker, the same hook the E2E suite uses, because isolating the current profile does not isolate the legacy migration. It stayed alive with its four processes and was closed without leaving one behind.

Two housekeeping facts worth keeping. The JSON transport of the writing tools decodes a `\u0000` escape into a real NUL byte, so a test written that way becomes a binary file for Git; the fix is to write the escape as a backslash sequence and to scan the tree for control characters after writing. And the branch now carries twelve reviewable work-unit commits with no push and no pull request: the delivery is the user's decision.

The scratch scripts of this feature were removed and the worktree is clean.

### L17 — 2026-11-29 — T10: one door for every external URL

The user answered the question about the notification gap with "No, corrigelo": the gap is closed inside this feature, not in a separate unit.

The gap was real, and it was the only place in the application where a URL reached the operating system without the rule that `AGENTS.md` states: clicking a desktop notification called `shell.openExternal(url)` with the URL the notification carried, while the `http`/`https` rule only protected the `shell:openExternal` channel. The RED test showed it plainly: the notification opened `file:///C:/Windows/System32/calc.exe`.

The fix is not a second validation but the absence of a second door. `ElectronShellPort` now owns the rule: it validates the URL and answers whether it opened, so `shell.openExternal` is called in exactly one place in the whole application and the URL that reaches it has already been checked. The IPC handler delegates to the port instead of validating on its own, and the notifier receives that port instead of the raw Electron shell. The property was renamed from `shell` to `shellPort`, so reading `this.shellPort.openExternal(url)` cannot be mistaken for a direct call to the operating system.

Observed evidence: the RED was observed before the fix (three failing tests, one of them the unsafe URL), the suite is 224 Vitest tests, the ten legacy checks are green with their 182 assertions, `npm run typecheck` is green, the build is green, the coverage is 85.16% statements, 72.49% branches, 88.39% functions and 86.91% lines, and the 8 Playwright Electron tests are green.

One thing left open on purpose: `src/main/index.js` still calls `shell.openPath` directly to open the folder of a bug. That path is not a URL: the repository builds it from an identifier it validates and from the folder it created, so the risk is not comparable. It is recorded here instead of being changed silently.

Risk: item 2 (security: the guard that decides which URLs may reach the operating system). The verification is inline and complete, following the standing user preference recorded in L6 for this feature: the focused RED and GREEN, the whole suite, the ten legacy nets, the typecheck, the build, the coverage and the E2E suite.

### L18 — 2026-11-29 — T11: the folder opening follows the same door

The user asked for the folder opening to follow the same door as the links: "Mete tambien openPath detras de un port". L17 left it open on purpose, and this unit closes it.

The composition root no longer touches the operating system. `ElectronShellPort` grew a second rule, `openPath`, and it is now the only place in the application that calls `shell.openPath` as well as `shell.openExternal`. The rule is a containment: the port receives the root of the bug inbox and refuses every folder that is not strictly inside it. A path that escapes with `..`, a sibling directory, the root itself and an empty string are all rejected before anything reaches the system. The port also translates the answer of Electron, which resolves with an empty string when it opened the path and with the reason when it did not, into the boolean that the rest of the application understands.

Opening the folder of a bug is now a use case, `OpenBugFolder`, in `src/application/use-cases/bug-use-cases.js`: the repository validates the identifier and creates the folder, and the port decides whether the operating system may open it. The inline function `openBugFolder` disappeared from `src/main/index.js` (495 lines before this unit, 496 after: the composition root gains a port and a use case, and loses the rule it used to hold), and the IPC handler calls the use case instead of a callback. The channel answers `{ ok: true }` when the folder was opened and `{ ok: false, error: 'No se pudo abrir la carpeta' }` when it was refused, so a refusal is now visible to the renderer instead of being an indistinguishable success.

Observed evidence: the RED was observed before the implementation (six failing tests: the use case did not exist, the port had no `openPath` and the channel still called the old callback), then GREEN: 230 Vitest tests, the ten legacy checks green with their 182 assertions, `npm run typecheck` green, the build green, the coverage at 85.96% statements, 73.30% branches, 89.52% functions and 87.73% lines, and the 8 Playwright Electron tests green. A grep over `src/` confirms the guarantee: the only two calls to the raw Electron shell are the two inside `electron-shell-port.js`.

Risk: item 2 (security: the guard that decides what the operating system is allowed to do) and item 3 (the `bugs:openFolder` channel is a contract the renderer consumes, and its shape is now explicit about a refused opening). The verification is inline and complete, following the standing user preference recorded in L6.

### L19 — 2026-11-29 — Delivery: v2.3.0 is published

The user asked for the whole delivery in one instruction: "push, pr, merge, crea nueva version y publícala". The fifteen work-unit commits went to `origin` on `feat/modernize-electron-clean-architecture`, the pull request #8 was opened with the verification table and the two security findings, and it was merged as `7a8ea73` with a merge commit, following the repository history. The remote branch was deleted after the merge.

The version is a minor bump, `2.2.5` → `2.3.0`: the application behaves the same, and the change is architectural and cosmetic at feature scale. `npm version minor` created `ada6c4b` and the tag `v2.3.0`, and both were pushed to `main`.

`npm run dist -- --publish always` built the NSIS installer, the portable executable, the blockmap and `latest.yml`, and uploaded them to the GitHub release that electron-builder created as a draft. The draft was published with `desTajo v2.3.0` as its name and the Spanish notes the repository uses, and `latest.yml` was downloaded back to confirm it announces `version: 2.3.0` and the installer hash: the auto-updater will see this release.

One cosmetic inconsistency worth recording: `npm version` substituted the message placeholder with the bare version, so the commit reads `chore(release): 2.3.0` while the previous releases read `chore(release): v2.2.5`. The tag is correct and the release is correct; rewriting a published commit to add one character was not worth it.

Observed evidence: PR #8 merged, `main` at `ada6c4b`, tag `v2.3.0` on the remote, release `desTajo v2.3.0` published (not a draft, marked latest) with `desTajo-Setup-2.3.0.exe` (74 897 KB), `desTajo-2.3.0.exe` (74 672 KB), the blockmap and `latest.yml` announcing `2.3.0`.

### L20 — 2026-11-29 — The README, read as a user would read it

The user asked for the README to be updated ("actualiza el readme"). Three of its statements were wrong, not just old.

The download link pointed to `v2.2.3` while `v2.3.0` was published. The requirements said "Node.js 18 o superior", but Vite 8 and electron-vite 6 declare `^20.19.0 || >=22.12.0`: a user on Node 18 would have installed the project and hit a failure the README told them was fine. And the release instructions described a manual upload of renamed files, while `npm run dist -- --publish always` publishes the hyphenated names itself, creates the release as a draft and needs a second step to publish it: the documentation described a process that no longer existed and hid the one that does.

The update also corrected the composition root description (it is no longer "window, tray, updater and composition": it is window, tray, capture window and `app:version`), the frameworks row (Electron adapters were missing) and the architecture section, which now states the single door to the operating system and the CommonJS-with-JSDoc rule for the clean layers. The release checklist gained its last step: update the download link in the README, the first thing that goes stale.

### L21 — 2026-11-29 — The README belongs inside the tag, and a deny rule decides who moves it

The user asked for the README to be part of the published version: "sube el readme en la version 2.3.0". The tag `v2.3.0` sat on `ada6c4b`, the release commit, while the corrected README was one commit later on `main` at `4a1c150`.

Before proposing anything, the blast radius was measured instead of assumed. `build.files` is `["out/**/*", "assets/**/*", "package.json"]` and the diff between the tag and `main` is `README.md` plus `odd/tasks/*.md`: neither ships in the packaged app. Moving the tag therefore leaves the four release assets byte-identical and `latest.yml` still announcing `2.3.0`, so the auto-updater never learns of the change. The only thing that moves is the source archive attached to the tag.

The first attempt, `git tag -f` plus `git push --force origin v2.3.0`, was refused with `permission.rejected` before the shell ran it. The cause was not a declined prompt: the global OpenCode config at `~/.config/opencode/opencode.json` hard-denies every force-push spelling (`"git push * --force*": "deny"`, `"git push -f*": "deny"`, the `-fu`/`-uf` and `git -C` forms). Retrying the same command would fail identically, and re-spelling the operation (deleting the remote tag and pushing it again) would be the same rewrite under a different name, which is exactly the bypass a deny rule exists to prevent. The blocker was reported with the two commands and the user ran them.

Observed evidence after the user's run: the remote tag object is `c60e490`, identical to the local annotated tag, and it peels to `4a1c150`; `gh api repos/jlozanoDev/destajo/commits/v2.3.0 --jq .sha` returns `4a1c150d7fcf3bc1d566c90bbcb1e5ff48fdff37`; the release is still `draft: false`, `prerelease: false`, named `desTajo v2.3.0`, with `desTajo-2.3.0.exe` (76 463 704 bytes), `desTajo-Setup-2.3.0.exe` (76 694 258 bytes), the blockmap (81 509 bytes) and `latest.yml` (342 bytes) all in `uploaded` state; and `https://raw.githubusercontent.com/jlozanoDev/destajo/v2.3.0/README.md` returns HTTP 200 with the `v2.3.0` download link, the `^20.19.0 || >=22.12.0` Node requirement and zero remaining `2.2.x` references.

### L22 — 2026-11-29 — Delivery: v2.3.1 is published

The user asked to publish v2.3.1, which was already committed and tagged: `37fc2e4 chore(release): 2.3.1` with tag `v2.3.1` peeling to `37fc2e4`, present both locally and on `origin`.

The tag existed but there was no GitHub Release carrying the binaries. `npm run dist -- --publish always` built the NSIS installer, the portable executable, the blockmap and `latest.yml`, uploaded them to a GitHub Release that electron-builder created as a draft on tag `v2.3.1`, and I then published it with `gh release edit v2.3.1 --draft=false --latest --title "desTajo v2.3.1"`. Release notes in Spanish document the change: the `copy:issue` config flattening fix (the preload invokes `{ ...config, ...payload }`, so the handler reads the config from `payload.config` or from the payload itself — reading only `payload.config` left it `undefined` and the GitLab diff failed with "Falta la URL de GitLab" even though repository and branch lists had loaded), plus the README update to v2.3.1.

Observed evidence: `gh api repos/jlozanoDev/destajo/releases/tags/v2.3.1` returns `draft: false`, `prerelease: false`, `name: desTajo v2.3.1`, `latest: true`, with `desTajo-2.3.1.exe` (76 463 580 bytes), `desTajo-Setup-2.3.1.exe` (76 694 154 bytes), the blockmap (81 362 bytes) and `latest.yml` (342 bytes) all in `uploaded` state. `latest.yml` was downloaded back from `releases/latest/download/latest.yml` and announces `version: 2.3.1` with the installer hash: the auto-updater will see this release.

`main` is clean and in sync with `origin/main` at `17506e6 docs: update download link to v2.3.1`.
