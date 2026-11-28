'use strict';
// Headless regression checks for the connection test buttons in Settings
// (Jira, GitLab and GitHub). Runs the real renderer/renderer.js against the
// DOM harness with a fake clock, so the 10 s auto-dismiss is deterministic.
// Run with: npm run check:settings   (node + assert, no test framework).
const assert = require('assert');
const { createHarness } = require('./test-support/renderer-stub');

const checks = [];
const check = (name, fn) => checks.push({ name, fn });
const tick = () => new Promise((resolve) => setImmediate(resolve));
const settle = async (harness) => {
  for (let i = 0; i < 6; i++) await tick();
};

const CONFIG = { baseUrl: 'https://jira.example', apiToken: 'jira-token' };
const AUTO_DISMISS_MS = 10 * 1000;

const callNames = (harness, name) => harness.calls.filter((call) => call.name === name);
const lastCall = (harness, name) => callNames(harness, name).slice(-1)[0];

async function openSettings(harness) {
  // Primero se deja cargar la configuracion guardada, como en la app real.
  await settle(harness);
  harness.el('settingsBtn').dispatch('click');
  await settle(harness);
}

function fill(harness, id, value) {
  const input = harness.el(id);
  input.value = value;
  input.dispatch('input');
}

check('el boton de probar conexion de GitLab se habilita solo con URL y token', async () => {
  const h = createHarness({ apiResults: { getConfig: CONFIG } });
  await openSettings(h);

  assert.strictEqual(
    h.el('testGitlabConnectionBtn').disabled,
    true,
    'sin credenciales el boton de GitLab va deshabilitado'
  );
  fill(h, 'gitlabUrl', 'https://gitlab.example');
  assert.strictEqual(
    h.el('testGitlabConnectionBtn').disabled,
    true,
    'una URL sin token no habilita el boton de GitLab'
  );
  fill(h, 'gitlabToken', 'gitlab-token');
  assert.strictEqual(
    h.el('testGitlabConnectionBtn').disabled,
    false,
    'con URL y token el boton de GitLab se habilita'
  );
});

check('el boton de probar conexion de GitHub se habilita con el token', async () => {
  const h = createHarness({ apiResults: { getConfig: CONFIG } });
  await openSettings(h);

  assert.strictEqual(
    h.el('testGithubConnectionBtn').disabled,
    true,
    'sin token el boton de GitHub va deshabilitado'
  );
  fill(h, 'githubToken', 'github-token');
  assert.strictEqual(
    h.el('testGithubConnectionBtn').disabled,
    false,
    'con token el boton de GitHub se habilita'
  );
});

check('probar conexion de GitLab consulta al proceso principal y muestra el resultado junto al boton', async () => {
  const h = createHarness({
    apiResults: {
      getConfig: CONFIG,
      testGitlabConnection: { ok: true, displayName: 'Ana GitLab' },
    },
  });
  await openSettings(h);
  fill(h, 'gitlabUrl', 'https://gitlab.example');
  fill(h, 'gitlabToken', 'gitlab-token');

  h.el('testGitlabConnectionBtn').dispatch('click');
  await settle(h);

  assert.strictEqual(callNames(h, 'testGitlabConnection').length, 1, 'debe probarse la conexion');
  assert.strictEqual(
    lastCall(h, 'testGitlabConnection').args[0].gitlabToken,
    'gitlab-token',
    'se prueba con las credenciales del formulario'
  );
  assert.match(h.el('gitlabTestStatus').textContent, /Ana GitLab/, 'el resultado va junto al boton');
  assert.strictEqual(
    h.el('formMessage').textContent,
    '',
    'el resultado no debe aparecer en el pie de la pantalla'
  );
});

check('probar conexion de GitHub muestra el error junto al boton', async () => {
  const h = createHarness({
    apiResults: {
      getConfig: CONFIG,
      testGithubConnection: { ok: false, error: 'GitHub respondio 401.' },
    },
  });
  await openSettings(h);
  fill(h, 'githubToken', 'github-token');

  h.el('testGithubConnectionBtn').dispatch('click');
  await settle(h);

  assert.strictEqual(callNames(h, 'testGithubConnection').length, 1);
  assert.match(h.el('githubTestStatus').textContent, /401/, 'el error va junto al boton');
  assert.strictEqual(h.el('formMessage').textContent, '', 'el error no debe aparecer en el pie');
});

check('probar conexion de Jira muestra el resultado junto al boton y no en el pie', async () => {
  const h = createHarness({
    apiResults: { getConfig: CONFIG, testConnection: { ok: true, displayName: 'Ana' } },
  });
  await openSettings(h);

  h.el('testBtn').dispatch('click');
  await settle(h);

  assert.match(h.el('jiraTestStatus').textContent, /Ana/, 'el resultado va junto al boton');
  assert.strictEqual(
    h.el('formMessage').textContent,
    '',
    'el resultado no debe aparecer en el pie de la pantalla'
  );
});

check('el resultado de probar conexion desaparece a los 10 segundos', async () => {
  const h = createHarness({
    apiResults: {
      getConfig: CONFIG,
      testGitlabConnection: { ok: true, displayName: 'Ana GitLab' },
    },
  });
  await openSettings(h);
  fill(h, 'gitlabUrl', 'https://gitlab.example');
  fill(h, 'gitlabToken', 'gitlab-token');

  h.el('testGitlabConnectionBtn').dispatch('click');
  await settle(h);
  assert.notStrictEqual(h.el('gitlabTestStatus').textContent, '', 'el mensaje se muestra');

  await h.advance(AUTO_DISMISS_MS);
  await settle(h);
  assert.strictEqual(
    h.el('gitlabTestStatus').textContent,
    '',
    'el mensaje debe desaparecer a los 10 segundos'
  );
});

check('el mensaje del pie tambien desaparece a los 10 segundos', async () => {
  const h = createHarness({ apiResults: { getConfig: CONFIG } });
  await openSettings(h);
  fill(h, 'gitlabUrl', 'https://gitlab.example');
  fill(h, 'gitlabToken', 'gitlab-token');

  h.el('saveGitlabCredentialsBtn').dispatch('click');
  await settle(h);
  assert.match(h.el('formMessage').textContent, /guardadas/, 'el aviso de guardado se muestra');

  await h.advance(AUTO_DISMISS_MS);
  await settle(h);
  assert.strictEqual(
    h.el('formMessage').textContent,
    '',
    'el aviso del pie debe desaparecer a los 10 segundos'
  );
});

(async () => {
  let failed = 0;
  for (const c of checks) {
    try {
      await c.fn();
      console.log('  ok  - ' + c.name);
    } catch (err) {
      failed += 1;
      console.log('  FAIL- ' + c.name + ' :: ' + (err && err.message));
    }
  }
  console.log(`SETTINGS CHECKS: ${checks.length - failed}/${checks.length} passed`);
  process.exitCode = failed ? 1 : 0;
})();
