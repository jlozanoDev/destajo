# Release desTajo v2.4.1

- Objetivo: sacar nueva versión a partir del tag v2.4.0 (working tree limpio, sin commits pendientes)
- Rama: `main`
- Delivery strategy: `ask-on-risk` (publicar solo con GH_TOKEN del usuario)
- Test runner: `npm run typecheck` + `npm test` + `npm run build`

## Specs

S1. Bump de versión a 2.4.1 en `package.json` y `package-lock.json`, commit `chore(release): 2.4.1` y tag `v2.4.1`. Scope: versión solamente.
S2. Actualizar `README.md`: enlace de descarga y nombres de artefactos de v2.3.3 a v2.4.1. Scope: sección Descargar.
S3. `git push origin main --follow-tags`. Requiere GH_TOKEN.
S4. `npm run build` (compila out/main, out/preload, out/renderer).
S5. `npm run dist -- --publish always` (genera instalador, portable, blockmap, latest.yml; crea release en borrador y sube a GitHub). Requiere GH_TOKEN.
S6. `gh release edit v2.4.1 --draft=false --latest --title "desTajo v2.4.1"`. Requiere GH_TOKEN.

## Tasks

- T1 — S1 — inline — commit pendiente
- T2 — S2 — inline — pendiente
- T3 — S3 — inline (necesita GH_TOKEN) — bloqueado
- T4 — S4 — inline — pendiente
- T5 — S5 — inline (necesita GH_TOKEN) — bloqueado
- T6 — S6 — inline (necesita GH_TOKEN) — bloqueado

## Log

L1. Usuario: "Revisa desde el ultimo tag. y vamos a sacar nueva versión. crea tag, publica, genera paquetes, latest.yaml etc etc. modifica readme tmb." Elección: patch 2.4.1 + publicar en GitHub.
