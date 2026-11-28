'use strict';
// Stub de electron-updater para las comprobaciones headless del actualizador.
// `__setResult` y `__setError` fijan lo que devuelve `checkForUpdates()` sin
// tocar la red; `__state` expone las llamadas y el feed configurado.

const state = {
  calls: 0,
  result: null,
  error: null,
  feedUrl: null,
  listeners: {},
  quitAndInstallCalls: [],
};

const autoUpdater = {
  autoDownload: false,
  autoInstallOnAppQuit: false,
  on(event, handler) {
    (state.listeners[event] = state.listeners[event] || []).push(handler);
    return this;
  },
  setFeedURL(feed) {
    state.feedUrl = feed;
  },
  async checkForUpdates() {
    state.calls += 1;
    if (state.error) throw state.error;
    return state.result;
  },
  quitAndInstall(isSilent, isForceRunAfter) {
    state.quitAndInstallCalls.push({ isSilent, isForceRunAfter });
  },
};

module.exports = {
  autoUpdater,
  __state: state,
  __setResult(result) {
    state.result = result;
    state.error = null;
  },
  __setError(error) {
    state.error = error;
  },
  __emit(event, ...args) {
    (state.listeners[event] || []).forEach((handler) => handler(...args));
  },
};
