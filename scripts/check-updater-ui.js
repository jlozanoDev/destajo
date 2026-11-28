'use strict';
// Comprobaciones headless del progreso de descarga del actualizador.
// Run with: npm run check:updater-ui   (node + assert, no test framework).
const assert = require('assert');
const { createHarness } = require('./test-support/renderer-stub');

const tick = () => new Promise((resolve) => setImmediate(resolve));

const checks = [
  {
    name: 'U1 el boton de buscar actualizaciones anuncia la busqueda',
    async fn(h) {
      h.el('checkUpdatesBtn').dispatch('click');
      assert.equal(
        h.el('updateCheckStatus').textContent,
        'Buscando actualizaciones...',
        'el panel informa de que se esta buscando'
      );
    },
  },
  {
    name: 'U2 durante la descarga se muestra el porcentaje y los bytes',
    async fn(h) {
      await h.fireUpdaterStatus({
        phase: 'progress',
        percent: 42,
        transferred: 10485760,
        total: 20971520,
      });
      const text = h.el('updateCheckStatus').textContent;
      assert.ok(text.includes('42%'), 'muestra el porcentaje descargado');
      assert.ok(text.includes('10.0 MB'), 'muestra los bytes descargados');
      assert.ok(text.includes('20.0 MB'), 'muestra el tamano total');
      const bar = h.el('updateProgress');
      assert.equal(bar.classList.contains('hidden'), false, 'la barra de progreso es visible');
      assert.equal(bar.value, 42, 'la barra refleja el porcentaje');
    },
  },
  {
    name: 'U3 el progreso tambien se ve en la barra de estado de la ventana',
    async fn(h) {
      await h.fireUpdaterStatus({
        phase: 'progress',
        percent: 75,
        transferred: 15728640,
        total: 20971520,
      });
      assert.ok(
        h.el('statusBar').textContent.includes('75%'),
        'la barra de estado de la ventana informa del progreso'
      );
    },
  },
  {
    name: 'U4 al terminar la descarga se avisa de la version y se oculta la barra',
    async fn(h) {
      await h.fireUpdaterStatus({ phase: 'downloaded', version: '2.2.5' });
      assert.ok(
        h.el('updateCheckStatus').textContent.includes('2.2.5'),
        'el panel indica la version descargada'
      );
      assert.equal(
        h.el('updateProgress').classList.contains('hidden'),
        true,
        'la barra de progreso se oculta al terminar'
      );
    },
  },
  {
    name: 'U5 un error del actualizador se muestra en el panel',
    async fn(h) {
      await h.fireUpdaterStatus({ phase: 'error', error: 'No se pudo leer el feed' });
      assert.ok(
        h.el('updateCheckStatus').textContent.includes('No se pudo leer el feed'),
        'el error se muestra sin ocultarlo'
      );
      assert.equal(
        h.el('updateCheckStatus').classList.contains('error'),
        true,
        'el error se marca con el estilo de error'
      );
    },
  },
];

(async () => {
  let failed = 0;
  const h = createHarness();
  try {
    for (const item of checks) {
      try {
        await item.fn(h);
        console.log('  ok  - ' + item.name);
      } catch (err) {
        failed += 1;
        console.log('  FAIL- ' + item.name + ' :: ' + (err && err.message));
      }
      await tick();
    }
  } catch (err) {
    failed = checks.length;
    console.error('CHECK FALLA:', err && err.stack);
  } finally {
    console.log(`UPDATER UI CHECKS: ${checks.length - failed}/${checks.length} passed`);
    process.exitCode = failed ? 1 : 0;
  }
})();
