'use strict';
// Comprobaciones headless de la version que muestra el panel "Acerca de".
// Run with: npm run check:version   (node + assert, no test framework).
const Module = require('module');
const path = require('path');
const assert = require('assert');

const REPO = path.join(__dirname, '..');
const electronStubPath = path.join(__dirname, 'test-support', 'electron-stub.js');

const origResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (request === 'electron') return electronStubPath;
  return origResolve.call(this, request, parent, ...rest);
};
const stub = require(electronStubPath);
const { createHarness } = require(path.join(__dirname, 'test-support', 'renderer-stub.js'));

const tick = async (times = 3) => {
  for (let i = 0; i < times; i += 1) {
    await new Promise((resolve) => setImmediate(resolve));
  }
};

const APP_VERSION = '9.9.9-test';

const checks = [
  {
    name: 'S1 el proceso principal expone la version real de la aplicacion',
    async fn() {
      stub.app.getVersion = () => APP_VERSION;
      require(path.join(REPO, 'src', 'main', 'index.js'));
      await tick(2);
      const handler = stub.__handlers['app:version'];
      assert.ok(handler, 'el canal app:version esta registrado');
      const version = await handler(null, {});
      assert.equal(version, APP_VERSION, 'devuelve app.getVersion()');
    },
  },
  {
    name: 'S2 el panel Acerca de muestra la version que devuelve el proceso principal',
    async fn() {
      const harness = createHarness({ apiResults: { getVersion: APP_VERSION } });
      await tick(4);
      const el = harness.el('aboutVersion');
      assert.ok(el, 'el renderer busca el elemento de la version');
      assert.equal(el.textContent, 'Version ' + APP_VERSION, 'muestra la version received');
    },
  },
  {
    name: 'S3 sin version disponible el renderer no se rompe ni muestra undefined',
    async fn() {
      const harness = createHarness();
      await tick(4);
      const el = harness.el('aboutVersion');
      const text = el ? el.textContent : '';
      assert.ok(!/undefined/.test(text), 'no escribe undefined en la interfaz');
    },
  },
];

(async () => {
  let failed = 0;
  try {
    for (const item of checks) {
      try {
        await item.fn();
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
    stub.__reset();
    console.log(`APP VERSION CHECKS: ${checks.length - failed}/${checks.length} passed`);
    process.exitCode = failed ? 1 : 0;
  }
})();
