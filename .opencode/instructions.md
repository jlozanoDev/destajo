# desTajo — project instructions

Deep reference for work in this repository. `AGENTS.md` holds the short contract; this file holds the map and the traps.

## What the app does

A single-window Electron app that polls Jira and surfaces comments where the current user is mentioned. Everything runs locally: no backend, no telemetry, no account system.

## Runtime shape

```
src/renderer/index.html + renderer.js + styles.css
        |
        |  window.api  (src/preload/index.ts, contextBridge)
        |  ipcRenderer.invoke
        v
src/main/index.js — composition root: window, tray, updater, IPC registration
        |
        +-- interface-adapters/ipc/*  →  application/use-cases/*  →  domain/entities/*
        |                                                        ↕
        |                                              application/ports/*
        |                                                        ↓
        +-- frameworks/drivers/* (JSON repositories, Jira/GitLab/GitHub clients)
        +-- frameworks/electron/* (clipboard, global shortcut, environment)
        |
        +-- config.json in app.getPath('userData')
        +-- Jira, GitLab and GitHub REST over fetch
```

The renderer never touches `fs`, `fetch`, or Node APIs. The main process owns all I/O.

## Layers

| Layer | Path | Rule |
| --- | --- | --- |
| Domain | `src/domain/entities/` | Pure functions and constants. No Electron, Node.js, filesystem, network or UI imports. |
| Application | `src/application/use-cases/`, `src/application/services/` | Depend on domain entities and ports. One class per behavior with `execute(...)`. |
| Ports | `src/application/ports/` | Typedef-only files describing what the use cases need. |
| Interface adapters | `src/interface-adapters/ipc/` | The only place that knows an IPC channel. Translate and never throw across IPC. |
| Frameworks & drivers | `src/frameworks/drivers/`, `src/frameworks/electron/` | Implement the ports. |
| Composition root | `src/main/index.js` | Wires the layers. A business rule that appears here belongs in the domain or in a use case. |

The clean layers are CommonJS with JSDoc types, checked by `tsconfig.clean.json` (`checkJs`, strict). Do not convert them to ESM: the headless harness loads the main process through a CommonJS `electron` stub.

## Typed IPC contract

`src/shared/contracts/ipc.ts` declares the channel map (`IpcChannelMap`, `IpcPushChannelMap`), the payload and response types and the `Result<T>` shape (`{ ok: true } & T` or `{ ok: false; error: string }`). `src/shared/contracts/api.ts` declares `DesTajoApi` and `CaptureApi`, the surfaces exposed through `window.api`.

| Channel | Preload method | Main handler | Returns |
| --- | --- | --- | --- |
| `app:version` | `getVersion()` | `app.getVersion()` | version string (la que muestra el panel "Acerca de") |
| `config:get` | `getConfig()` | `GetConfig` | config object or `null` |
| `config:save` | `saveConfig(cfg)` | `SaveConfig` | `{ ok: true }` or `{ ok: true, hotkeyError }` or `{ ok: false, error }` |
| `jira:test` | `testConnection(cfg)` | `GetJiraUser` | `{ ok, displayName, accountId }` |
| `gitlab:test` | `testGitlabConnection(cfg)` | `TestGitLabConnection` | `{ ok, displayName }` |
| `github:test` | `testGithubConnection(cfg)` | `TestGitHubConnection` | `{ ok, displayName }` |
| `jira:notifications` | `getNotifications(cfg)` | `GetNotifications` | `{ ok, notifications }` |
| `gitlab:projects` | `getGitlabProjects(cfg, search)` | `ListGitLabProjects` | `{ ok, projects, truncated }` |
| `gitlab:branches` | `getGitlabBranches(cfg, projectId, search)` | `ListGitLabBranches` | `{ ok, branches, truncated }` |
| `github:repos` | `getGithubRepos(cfg, search)` | `ListGitHubRepos` | `{ ok, repos, truncated }` |
| `github:branches` | `getGithubBranches(cfg, repo, search)` | `ListGitHubBranches` | `{ ok, branches, truncated }` |
| `jira:searchIssues` | `searchIssues(cfg, query)` | `SearchIssues` | `{ ok, results }` |
| `jira:issueCopyData` | `getIssueCopyData(cfg, issueKey)` | `GetIssueCopyData` | `{ ok, issue, sections, comments, attachments }` |
| `copy:issue` | `copyIssue(cfg, payload)` | copy flow | `{ ok, sections, comments, attachments, downloaded, failed, chars, folder }` |
| `shell:openExternal` | `openExternal(url)` | validated `shell.openExternal` | `boolean` |
| `notify` | `notify(payload)` | native `Notification` | `boolean` |
| `bugs:*` | `listBugs()`, `createBug()`, `updateBug()`, `deleteBug()`, image channels, markdown channels, `openBugFolder()`, `openBugCapture()`, `closeBugCapture()`, `getBugContext()`, draft channels | `registerBugHandlers` | `{ ok, ... }` |
| `clipboard:writeText` | `writeClipboard(text)` | `clipboard.writeText` | `boolean` |
| `updater:check` | `checkForUpdates()` | updater | updater status |
| `updater:status` | `onUpdaterStatus(cb)` | push from main | updater status |

A new channel needs four edits together: the channel in `src/shared/contracts/ipc.ts`, the method in the matching preload, the handler in `src/interface-adapters/ipc/*` and the call site in the renderer. A capture-window-only channel belongs in `src/preload/capture.ts` with its own CSP.

The capture window uses its own bridge: `createBug`, `getBugContext`, the three draft channels, `closeBugCapture` and the `capture:shown` push. Keep that surface minimal.

## Configuration

`config:save` returns `{ ok: true }` or `{ ok: false, error }`; it never rejects across IPC. A rejected save leaves `config.json` untouched, so the renderer must check `ok` and keep the settings modal open. After a successful save the renderer re-reads `getConfig()` because the main process normalizes the URLs. The handler preserves `gitlabUrl`, `gitlabToken`, `githubUrl`, `githubToken`, `bugHotkey`, and `bugStartAtLogin` when a partial payload omits them. If the settings modal was opened from the copy flow (`state.returnToCopyModal`), `restoreCopyModalAfterGitSetup()` reopens the copy modal with the appropriate provider panel visible — do not replace it with a plain `closeModal()`, that leaves the selectors hidden.

The credentials are plain text in `config.json` inside `app.getPath('userData')`. A later SQLite adapter can implement the same repository port without touching the use cases.

## Jira access

Base URL normalization (trailing slashes stripped, `https://` prefixed when missing) exists twice, in `src/domain/entities/config.js` and in `src/renderer/renderer.js`. Change both together or the UI and the client disagree.

Auth: `Basic base64(email:token)` when an email is configured, otherwise `Bearer token`. That covers Jira Cloud API tokens (email + token) and Server/Data Center personal access tokens (token only).

Fallback chains, all intentional:

| Purpose | First try | Fallback |
| --- | --- | --- |
| Current user | `GET /rest/api/3/myself` | `GET /rest/api/2/myself` |
| Issue search | `POST /rest/api/3/search/jql` | `GET /rest/api/2/search` on 404/410 |
| Notifications | `GET /rest/api/3/notifications` | comment mention scan |

Rate limiting: 429 responses retry using `Retry-After` (capped at 30 s), two retries by default.

Mention scan: JQL `comment ~ currentUser() AND updated >= -90d`, retried with `comment ~ "<accountId>"` on 400. Limits: 100 issues, 4 concurrent requests, up to 10 comment pages of 100 per issue.

## GitLab access

- Configure the GitLab instance root URL and an access token with `api` permission. Require HTTPS; HTTP is allowed only for loopback test servers.
- `src/frameworks/drivers/gitlab-client.js` sends the token in the `PRIVATE-TOKEN` header to that configured host and uses `/projects`, `/projects/:id/repository/branches`, and `/projects/:id/repository/compare`. Requests reject redirects to avoid forwarding the token.
- Project and branch lists are searched **server-side** with the `search` parameter, one page of 100 (`per_page=100&page=1`) per query. `truncated: true` means GitLab filled the page, so the UI asks for a more specific term. The renderer debounces queries at 250 ms and keeps one sequence number per field, so a slow response never overwrites a newer list of the same field.
- The comparison uses the target branch as `from` and source branch as `to`; its diff is appended after the Jira Markdown.
- GitLab credentials share `config.json` in `app.getPath('userData')` and are stored in plain text like Jira credentials. Never log either token or include it in copied Markdown.

## GitHub access

- Configure a Personal Access Token (classic or fine-grained) with `repo` permission. The default instance URL is `https://api.github.com`; GitHub Enterprise Server instances are supported by changing the URL (HTTPS required, HTTP only for local loopback).
- `src/frameworks/drivers/github-client.js` sends the token in the `Authorization: Bearer` header to that configured host and uses `/user/repos`, `/repos/{owner}/{repo}/branches`, and `/repos/{owner}/{repo}/compare/{base}...{head}`. Requests reject redirects to avoid forwarding the token; the `Accept: application/vnd.github.v3.diff` header is preferred for unified diffs, with fallback to JSON.
- Repository and branch lists are searched **server-side** with the `search` parameter, one page of 100 per query. `truncated: true` means GitHub filled the page, so the UI asks for a more specific term.
- The comparison uses the target branch as `from` (base) and source branch as `to` (head); its diff is appended after the Jira Markdown with the label `## Diff de PR — {owner/repo} · {origen} → {destino}`.
- The contracted field of a repository is `fullName` (`owner/repo`), plus `owner`, `defaultBranch` and `htmlUrl`. The renderer must not read the raw `full_name`: the contract is what crosses the bridge.
- GitHub API rate limiting: authenticated users get 5,000 req/hour; the 250 ms debounce and single-page limit are the only guards.

## Bug inbox

The app is also a scratch pad for bugs found while developing. It never writes to Jira or GitLab for this feature: the user creates the task by hand and the app only records the key.

- `globalShortcut` opens `src/renderer/capture/index.html` in its own frameless, always-on-top window (`show: false`, positioned near the cursor with `screen.getDisplayNearestPoint`), so capture works with any application focused. `capture:shown` is pushed only when the window was hidden: pressing the hotkey again must not wipe what the user is typing.
- The default accelerator is `Control+Alt+J`, stored as `bugHotkey` in `config.json` and editable in Settings through a read-only field that captures the pressed combination. `normalizeAccelerator` (domain rule) requires at least one modifier plus a key. If `register` returns `false`, the shortcut driver re-registers the previous combination and `config:save` answers `{ ok: true, hotkeyError }`, so the user is never left without a shortcut.
- With a tray present, closing the main window hides it (`window-all-closed` only quits when there is no tray), so the hotkey stays alive. `app.requestSingleInstanceLock` keeps a second instance from stealing it; `will-quit` unregisters every shortcut. `app.setLoginItemSettings` runs only when `app.isPackaged`.
- One folder per entry: `app.getPath('userData')/bugs/<id>/nota.json` plus `img-N.<ext>`, with `id` matching `^b-\d{14}-[0-9a-f]{4}$`. There is no central index: `bugs:list` reads the folders and skips anything unreadable. **The folder name is the authoritative id**: `normalizeBugNote` receives it as `trustedId` and ignores whatever `nota.json` claims, and the repository refuses to write an id that does not match the pattern. Every id and filename is validated before a read, write or delete, so nothing reaches outside its own folder.
- Limits: 10 MB per image, 20 images per entry, 300 characters of title, 20 000 of details, 10 links. Image bytes cross IPC as an `ArrayBuffer`; the repository converts it before checking length (`.length` is `undefined` on an `ArrayBuffer`).
- Links are classified by origin in `classifyLink`: `slack` (`*.slack.com/archives/…`), `jira` (`/browse/KEY-123`), `web`, or `otro`. A Jira link also suggests the related issue. Slack is treated as a source of context, never as an API to integrate.
- States: `new` → `created` (needs a key matching `^[A-Z][A-Z0-9_]*-\d+$`, also accepted as a `/browse/…` URL; stores `createdJiraAt`) → `archived`. Reopening a created entry clears its key.
- Drafts live in `bugs/.draft.json` and hold text, links and the issue only — never image bytes. `Esc` saves them, saving an entry clears them, and an empty draft deletes the file instead of creating an empty one.
- `bugs:context` feeds the capture window the last issue key touched by the copy flow and, if the clipboard holds exactly one `http(s)` URL, that URL as a suggested link.

## Notification shape

`{ id, subject, issueKey, textBody, author, created, reason, read, webUrl }`, where `id` is `<issueId>:<commentId>` (or `<issueId>:mention` for the per-issue fallback). Sorted newest first.

## Traps

- `stripHtml` and `decodeHtml` in `src/renderer/renderer.js` parse remote HTML by assigning to `innerHTML` on a detached element. It does not execute scripts there, but it can load resources. If you extend text extraction, prefer `DOMParser` and never move that parsing into the live DOM.
- `read` from the main process comes from a 24-hour freshness window and is ignored by the renderer. The real read state is `destajo:readIds` in `localStorage`, keyed by notification `id`.
- `state.seenIds` drives the sound and the desktop notification for new mentions. It resets on config save so a fresh connection does not fire a burst of alerts.
- `backgroundThrottling: false` keeps the 5-minute poll and the 6-hour update check alive while the window is hidden. Removing it silently breaks the core promise of the app.
- The updater only runs when `app.isPackaged`. Skipping `checkForUpdates` in development is intentional.
- `configureUpdater` only sets a feed when `updateUrl` is configured; otherwise `electron-updater` falls back to `build.publish` in `package.json`.
- `scripts/serve-dist.js` is the reference update server. It must answer range requests because `electron-updater` fetches `.blockmap` diffs.
- `scripts/make-icon.js` must run through Electron (`npx electron scripts/make-icon.js`); it renders the SVG offscreen and needs a display.
- `build.files` is a whitelist of `out/**/*`, `assets/**/*` and `package.json`. A new runtime file or folder that is not listed there is absent from the packaged app.
- `.filter-tab` exists twice: the notification filter bar and the bug modal tabs. The wiring keeps `document.querySelectorAll('.filter-tab')` but ignores any tab without `data-filter`, otherwise clicking a bug tab sets `state.filter` to `undefined` and empties the notification list.
- The bug thumbnails in the main window are data URLs, so its CSP needs `img-src 'self' data:`. The capture window previews local files with `URL.createObjectURL`, so its CSP additionally needs `blob:`; without it Chromium refuses every image and the window looks like it never attached anything.
- `state.bugSettingsLoaded` gates the `bugHotkey`/`bugStartAtLogin` keys in `currentFormConfig()`: a payload that omits them makes `main.js` keep what is stored. `openModal()` always sets it to true (and paints the defaults when there is no stored config), otherwise the very first save of a fresh install would throw away the combination the user just captured.
- `copy:issue` is the only channel whose preload **flattens** the configuration: `copyIssue(config, payload)` invokes `{ ...config, ...payload }`, so the handler must read the config from `payload.config` **or** from the payload itself. Reading only `payload.config` left the config `undefined` and the GitLab diff failed with "Falta la URL de GitLab" even though the repository and branch lists had loaded (they use the nested `{ config, search }` shape).
- `scripts/check-bug-inbox.js` keeps process-wide state between its checks: `stub.__shortcuts` and the module-level shortcut state in `src/main/index.js` survive `stub.__reset()`, so shortcut assertions must be relative to what the check itself saved.
- The task screen is two overlays: `#tasksModal` lists the tasks and `#taskDetailModal` opens on top of it with the subtareas of the selected task. Both are siblings of `#taskImageViewer`, never nested inside each other, so the detail modal can be centred over the whole window.
- Task element IDs must stay unique in `src/renderer/index.html`: a duplicated "Nuevo arreglo" block once made `getElementById` bind to the first copy and broke the whole screen. `npm run check:tasks` fails on any duplicate ID.
- Task progress (`incidenceCount` / `doneIncidenceCount`) comes from `listTasks`, but `tasks:update` answers with the saved task only, so the renderer keeps the previous counters when it replaces the task in the list.

## Packaging

`appId` is `com.destajo.app` and `productName` is `desTajo`; `app.setAppUserModelId` must stay in sync on Windows or notifications lose their identity.

- Windows targets: `nsis` (assisted install, per-user) and `portable`.
- Output goes to `dist/`, which is git-ignored. The application itself is built into `out/` by electron-vite and packaged from there.

## Change checklist

- [ ] Renderer DOM built with `createElement` + `textContent`.
- [ ] New IPC channel wired in the contract, the preload, the handler and the call site.
- [ ] New user-facing text is Spanish and neutral.
- [ ] `node --check` clean on touched files and `npm run typecheck` green.
- [ ] The applicable `npm run test:*` projects and `npm run check:*` scripts pass.
- [ ] Manual run: settings → test connection → refresh → filter → mark read → open a card.
- [ ] Manual run for the bug inbox: hotkey from another app → capture with an image → `Esc` → reopen → mark as created → copy Markdown.
- [ ] No token, absolute path, or build output in the diff.
