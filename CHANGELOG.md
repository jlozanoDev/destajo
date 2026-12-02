# Changelog

All notable changes to desTajo are documented in this file.

## [2.4.0] — 2026-12-02

### Added
- Independent "new fix" modal with parent-task information in the task screen.
- Syntax highlighting in task modal and code preview (`code-highlight.js`).
- Code type selector in task modal and capture window.
- `codeType` field on task incidences.
- Paste clipboard into code snippet when linking a task.
- `clipboard:readText` IPC channel.

### Changed
- Unified default bug shortcut to `Control+Alt+J` (`bugHotkey`).

### Fixed
- New fix modal now stays on top of the parent modal (z-index).
- `highlightCode` import path in task-capture.js.
- `renderer.js` CommonJS compatibility for `check:tasks`.
- `AppConfig` completed with `taskHotkey` and `taskShortcutActive`.
