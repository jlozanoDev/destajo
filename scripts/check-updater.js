'use strict';
// Comprobaciones headless del boton "Buscar actualizaciones".
// Run with: npm run check:updater   (node + assert, no test framework).
const Module = require('module');
const path = require('path');
const assert = require('assert');

const REPO = path.join(__dirname, '..');
const electronStubPath = path.join(__dirname, 'test-support', 'electron-stub.js');
const updaterStubPath = path.join(__dirname, 'test-support', 'electron-updater-stub.js');

const origResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (request === 'electron') return electronStubPath;
  if (request === 'electron-updater') return updaterStubPath;
  return origResolve.call(this, request, parent, ...rest);
};

const stub = require(electronStubPath);
const updaterStub = require(updaterStubPath);

// setupUpdater() se registra dentro de app.whenReady(): el stub debe resolver
// para que el canal 'updater:check' quede disponible.
stub.app.whenReady = () => Promise.resolve();

require(path.join(REPO, 'src', 'main', 'index.js'));

const tick = () => new Promise((resolve) => setImmediate(resolve));

// El feed de electron-updater devuelve updateInfo siempre, incluso cuando la
// version instalada ya es la ultima; la senal de "hay version nueva" es
// `isUpdateAvailable`.
const feed = (version, isUpdateAvailable) => ({
  isUpdateAvailable,
  updateInfo: { version, files: [], path: `desTajo-Setup-${version}.exe` },
  versionInfo: { version },
});

const checks = [
  {
    name: 'S1 sin empaquetar avisa de que solo funciona en la app instalada',
    async fn(h) {
      stub.app.isPackaged = false;
      updaterStub.__setResult(feed('2.3.0', true));
      const res = await h['updater:check'](null, {});
      assert.equal(res.updateInfo, null, 'no se anuncia ninguna version');
      assert.equal(res.message, 'Solo disponible en app empaquetada');
      assert.equal(res.error, undefined, 'no es un error');
    },
  },
  {
    name: 'S2 con la version instalada ya actualizada dice que tienes la ultima',
    async fn(h) {
      stub.app.isPackaged = true;
      updaterStub.__setResult(feed('2.2.1', false));
      const res = await h['updater:check'](null, {});
      assert.equal(res.updateInfo, null, 'no se anuncia una version que ya tienes');
      assert.equal(res.message, 'Ya tienes la ultima version');
      assert.equal(res.error, undefined, 'no es un error');
    },
  },
  {
    name: 'S3 con una version mas nueva en el feed anuncia la descarga',
    async fn(h) {
      stub.app.isPackaged = true;
      updaterStub.__setResult(feed('2.3.0', true));
      const res = await h['updater:check'](null, {});
      assert.equal(res.updateInfo.version, '2.3.0', 'informa de la version nueva');
      assert.equal(res.message, 'Nueva version: 2.3.0');
      assert.equal(res.error, undefined, 'no es un error');
    },
  },
  {
    name: 'S4 un feed con una version anterior no se anuncia como nueva',
    async fn(h) {
      stub.app.isPackaged = true;
      updaterStub.__setResult(feed('2.1.0', false));
      const res = await h['updater:check'](null, {});
      assert.equal(res.updateInfo, null, 'no se anuncia una version anterior');
      assert.equal(res.message, 'Ya tienes la ultima version');
    },
  },
  {
    name: 'S5 un feed sin version se trata como que no hay nada nuevo',
    async fn(h) {
      stub.app.isPackaged = true;
      updaterStub.__setResult({ isUpdateAvailable: false, updateInfo: null });
      const res = await h['updater:check'](null, {});
      assert.equal(res.updateInfo, null);
      assert.equal(res.message, 'Ya tienes la ultima version');
    },
  },
  {
    name: 'S6 el error del actualizador se propaga sin romperse',
    async fn(h) {
      stub.app.isPackaged = true;
      updaterStub.__setError(new Error('No se pudo leer el feed'));
      const res = await h['updater:check'](null, {});
      assert.equal(res.updateInfo, null);
      assert.equal(res.error, 'No se pudo leer el feed');
    },
  },
  {
    name: 'S7 al terminar la descarga instala y vuelve a abrir la aplicacion',
    async fn() {
      updaterStub.__state.quitAndInstallCalls.length = 0;
      updaterStub.__emit('update-downloaded', { version: '2.3.0' });
      const calls = updaterStub.__state.quitAndInstallCalls;
      assert.equal(calls.length, 1, 'se pide instalar la actualizacion descargada');
      assert.equal(calls[0].isSilent, true, 'la instalacion es automatica');
      assert.equal(calls[0].isForceRunAfter, true, 'la app se vuelve a abrir tras instalar');
    },
  },
  {
    name: 'S8 el proceso principal avisa al renderer de la version disponible',
    async fn() {
      const win = stub.__windows[0];
      win.sent.length = 0;
      updaterStub.__emit('update-available', { version: '2.3.0' });
      const msg = win.sent.find((item) => item.channel === 'updater:status');
      assert.ok(msg, 'se envia el estado del actualizador al renderer');
      assert.equal(msg.payload.phase, 'available');
      assert.equal(msg.payload.version, '2.3.0');
    },
  },
  {
    name: 'S9 el proceso principal informa del progreso de la descarga',
    async fn() {
      const win = stub.__windows[0];
      win.sent.length = 0;
      updaterStub.__emit('download-progress', {
        percent: 42.4,
        transferred: 10485760,
        total: 20971520,
      });
      const msg = win.sent.find((item) => item.channel === 'updater:status');
      assert.ok(msg, 'se envia el progreso al renderer');
      assert.equal(msg.payload.phase, 'progress');
      assert.equal(msg.payload.percent, 42);
      assert.equal(msg.payload.transferred, 10485760);
      assert.equal(msg.payload.total, 20971520);
    },
  },
  {
    name: 'S10 al terminar la descarga se avisa al renderer de la version instalada',
    async fn() {
      const win = stub.__windows[0];
      win.sent.length = 0;
      updaterStub.__emit('update-downloaded', { version: '2.3.0' });
      const msg = win.sent.find((item) => item.channel === 'updater:status');
      assert.ok(msg, 'se informa de la descarga completada');
      assert.equal(msg.payload.phase, 'downloaded');
      assert.equal(msg.payload.version, '2.3.0');
    },
  },
];

(async () => {
  let failed = 0;
  try {
    await tick();
    await tick();
    const h = stub.__handlers;
    assert.ok(h['updater:check'], 'el canal updater:check esta registrado');
    for (const item of checks) {
      try {
        await item.fn(h);
        console.log('  ok  - ' + item.name);
      } catch (err) {
        failed += 1;
        console.log('  FAIL- ' + item.name + ' :: ' + (err && err.message));
      }
    }
  } catch (err) {
    failed = checks.length;
    console.error('CHECK FALLA:', err && err.stack);
  } finally {
    stub.app.isPackaged = false;
    stub.__reset();
    console.log(`UPDATER CHECKS: ${checks.length - failed}/${checks.length} passed`);
    process.exitCode = failed ? 1 : 0;
  }
})();
