# desTajo

desTajo (antes **NotiJira**) es una aplicación de escritorio para Windows con herramientas para el día a día del desarrollo: vigila Jira y te avisa cuando te mencionan en un comentario, copia una tarea a Markdown con el diff de GitLab, y te deja apuntar un bug en segundos mientras trabajas, con imágenes y enlaces, para crear la tarea después. Todo corre en local: sin servidor propio, sin telemetría y sin cuentas adicionales.

## Descargar

Hasta la versión 1.2.0 la aplicación se llamó **NotiJira**. A partir de la versión 2.0.0, la aplicación pasa a ser **desTajo** y los instaladores se publican como `desTajo-Setup-<versión>.exe` y `desTajo-<versión>.exe`.

[Descargar desTajo v2.3.2 en GitHub](https://github.com/jlozanoDev/destajo/releases/tag/v2.3.2). En **Assets**, elige `desTajo-Setup-2.3.2.exe` para instalar o `desTajo-2.3.2.exe` para usar la versión portable. La página de la [última versión](https://github.com/jlozanoDev/destajo/releases/latest) siempre apunta a la release más reciente.

## Ruta rápida

1. `npm install`
2. `npm run dev` (o `npm start` para abrir la versión ya compilada)
3. Pulsa **Configuracion** e introduce la URL de tu Jira, tu email y tu API token.
4. Pulsa **Probar conexion** (en **Cuenta de Jira**) y después **Guardar**. El resultado de la prueba aparece junto al botón y desaparece solo a los 10 segundos.
5. Opcionalmente, configura la URL HTTPS y el token de GitLab en el apartado **Proveedores Git → GitLab**, y/o el token de GitHub en **Proveedores Git → GitHub** para incluir diffs de MR/PR al copiar una tarea. Cada proveedor tiene su propio **Probar conexion**, que se habilita cuando hay credenciales y valida el token contra el servidor configurado.
6. Para apuntar un bug desde cualquier aplicación, pulsa `Ctrl+Alt+J` (se cambia en **Configuracion → Captura rapida**) o el icono de la bandeja.

Desde ese momento la app revisa tus menciones cada 5 minutos y muestra una notificación nativa (con sonido) cuando aparece una nueva.

## Requisitos

- Node.js `^20.19.0` o `>=22.12.0`, solo para desarrollo. La app empaquetada no lo necesita. Es el requisito de Vite 8 y electron-vite 6: con Node 18 el `npm install` y el build fallan.
- Jira Cloud con un API token, o Jira Server/Data Center con un Personal Access Token.

## Autenticación

| Jira | Email | Token |
| --- | --- | --- |
| Cloud | El email de tu cuenta de Atlassian | API token de `id.atlassian.com` |
| Server / Data Center | Déjalo vacío | Personal Access Token |

Con email, la app envía `Basic <email:token>`; sin email, envía `Bearer <token>`.

El token de Jira se guarda en texto plano en `config.json` dentro de la carpeta de datos de usuario de la aplicación. No se registra en logs ni se envía a ningún sitio que no sea tu propio Jira.

## Proveedores Git (GitLab + GitHub)

En **Configuracion → Proveedores Git** puedes configurar **GitLab** y **GitHub** de forma independiente:

- **GitLab**: introduce la URL HTTPS de tu instancia y un token de acceso con permiso `api`. La aplicación busca en GitLab los proyectos accesibles para ese token.
- **GitHub**: introduce un Personal Access Token (clásico o fine-grained) con permiso `repo`. La URL por defecto es `https://api.github.com`; puedes cambiarla para GitHub Enterprise Server. El token se valida como secreto y solo se envía a la URL configurada.

Cada bloque tiene un botón **Probar conexion** que se habilita en cuanto hay credenciales: comprueba la URL y el token contra el propio proveedor (GitLab: `GET /api/v4/user`; GitHub: `GET /user`) y te dice con qué usuario te has conectado. El aviso se muestra junto al botón y desaparece a los 10 segundos.

Al marcar **Obtener diff (MR / PR)** al copiar una tarea, el comportamiento depende de los proveedores configurados:

- **Solo uno configurado** (GitLab o GitHub): se selecciona automáticamente y muestra sus buscadores sin preguntar.
- **Ambos configurados**: aparece un selector rápido (GitLab | GitHub) para elegir el proveedor de la tarea; se recuerda la última elección.
- **Ninguno configurado**: se informa y se redirige a la pantalla de configuración.

Buscadores para **GitLab** (proyecto, rama origen, rama destino) y **GitHub** (repositorio, rama origen, rama destino):
- Cada texto se envía al proveedor (parámetro `search`, con retardo de un cuarto de segundo) y sugiere lo que coincida.
- Se elige con un clic o con las flechas + `Enter`; `Escape` cierra sin perder la elección anterior.
- Al elegir un proyecto/repositorio, el buscador de origen empieza por la clave de la tarea Jira y el de destino por `develop` (o la rama por defecto del repo en GitHub). Si el proveedor devuelve una rama que coincide exactamente, queda seleccionada automáticamente.
- Cada búsqueda trae una página de 100 resultados. Si el proveedor la llena, el aviso te pide que concretes más el texto.

El diff de la comparación se añade al final del Markdown copiado:
- **GitLab**: `## Diff de MR — {proyecto} · {origen} → {destino}`
- **GitHub**: `## Diff de PR — {owner/repo} · {origen} → {destino}`

Las credenciales se guardan en texto plano junto a la configuración local; puedes eliminarlas desde el mismo apartado. Los tokens nunca se incluyen en logs ni en el texto copiado. HTTP solo se admite para pruebas en `localhost`.

## Capturar incidencias

Mientras desarrollas, el bug suele aparecer en el navegador, en la consola o en un mensaje de Slack: no cuando la app de Jira está delante. Por eso la captura es una ventana propia que se abre con un **atajo global** (`Ctrl+Alt+J` por defecto) con cualquier aplicación en primer plano, y también desde el icono de la bandeja.

- La ventana pide poco a propósito: **título** (obligatorio), detalles, enlaces e imágenes. `Enter` en el título guarda y cierra; `Ctrl+Enter` guarda desde cualquier campo; `Esc` cierra **conservando un borrador** que se recupera al volver a abrir la ventana.
- Las imágenes se añaden pegándolas (`Ctrl+V`), arrastrándolas o con el selector. Se ven como miniaturas y se pueden quitar. Límites: 10 MB por imagen y 20 por incidencia; lo que no encaja se descarta avisando.
- Los enlaces se etiquetan solos según su origen: **Slack**, **Jira**, **Web** u **Otro**. Si pegas un `/browse/CLIN-530`, además rellena el issue relacionado. Al abrir la ventana, si el portapapeles contiene una única URL te la ofrece como enlace, y el campo de issue parte del último issue que usaste en la utilidad de copia.
- Todo se guarda en tu equipo, en la carpeta de datos de usuario (`bugs/<identificador>/` con `nota.json` y las imágenes). No hay índice central ni sincronización: puedes copiar la incidencia como Markdown, copiar las rutas de las imágenes o abrir la carpeta para arrastrarlas donde quieras.
- El ciclo se cierra a mano: **no se crea ninguna tarea en Jira**. Cuando tú has creado la issue, escribes su clave en **Marcar como creada** y la incidencia pasa a **Creadas**, con enlace a Jira y fecha. Las pestañas de la bandeja son **Pendientes / Creadas / Todas**, con buscador de texto.

El atajo es configurable: en **Configuracion → Captura rapida** pulsas la combinación y se guarda. Si otra aplicación ya usa esa combinación, la app recupera la anterior y te avisa, así que nunca te quedas sin capturar. Ahí mismo puedes activar **Arrancar con Windows** (solo tiene efecto en la versión instalada). Cerrar la ventana principal no cierra la aplicación mientras exista el icono de bandeja: desde **Salir** del menú de la bandeja se cierra de verdad.

## Qué hace

| Comportamiento | Detalle |
| --- | --- |
| Búsqueda | Comentarios de los últimos 90 días donde apareces mencionado |
| Refresco | Automático cada 5 minutos, y manual con **Actualizar** |
| Avisos | Notificación nativa de Windows + tono al detectar menciones nuevas |
| Filtros | No leídas, leídas y todas, con contadores |
| Estado de lectura | Se guarda en el equipo (`localStorage`), no en Jira |
| Abrir en Jira | Al pulsar una tarjeta se abre el comentario en el navegador |
| Buscar y copiar | Buscador de tareas por clave o texto y copia al portapapeles, en Markdown, de las pestañas y comentarios elegidos, con imágenes y archivos descargados localmente |
| Diff de GitLab / GitHub | Al activar **Obtener diff (MR / PR)**, eliges el proveedor (si hay dos) y buscas el proyecto/repositorio y las ramas con sugerencias; añade la comparación al final de la copia |
| Capturar incidencias | Ventana propia abierta con atajo global desde cualquier aplicación: título, detalles, enlaces clasificados (Slack, Jira, web), imágenes pegadas o arrastradas y borrador al cerrar |
| Bandeja de incidencias | Listado local con pestañas Pendientes / Creadas / Todas, buscador, contador en la barra, copia como Markdown y registro de la clave de Jira al crear la tarea a mano | Gestión de tareas | Listado de tareas con estado y progreso de subtareas, detalle con tachado instantáneo, copia de arreglos por tarea y por arreglo, y atajo rápido configurable (Ctrl+Alt+K por defecto) |
| Actualizaciones | Comprobación automática cada 6 horas en la versión empaquetada y botón **Buscar actualizaciones** en **Configuracion → Actualizaciones** |

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Abre la app en modo desarrollo con recarga en caliente (HMR) |
| `npm start` | Abre la app ya compilada (equivalente a `electron-vite preview`) |
| `npm run build` | Compila main, preload y renderer con electron-vite en `out/` |
| `npm run typecheck` | Comprueba los tipos de los contratos, el preload y las capas limpias |
| `npm test` | Ejecuta toda la suite de Vitest (unitarias y de integración) |
| `npm run test:unit` | Solo las pruebas unitarias (entidades y casos de uso con dobles) |
| `npm run test:integration` | Solo las pruebas de integración (adaptadores y persistencia aislada) |
| `npm run test:coverage` | Ejecuta la suite con la cobertura y aplica los umbrales de las capas limpias |
| `npm run test:e2e` | Compila y ejecuta las pruebas end-to-end con Playwright sobre Electron |
| `npm run pack` | Genera la app sin instalador en `dist/` |
| `npm run dist` | Genera el instalador NSIS y la versión portable en `dist/` |
| `npm run check:adf` | Comprueba el conversor ADF→Markdown (13 aserciones) |
| `npm run check:copy` | Comprueba el flujo de búsqueda y copia contra un Jira, GitLab y GitHub simulados (55 aserciones) |
| `npm run check:renderer` | Comprueba los comboboxes de GitLab de la modal de copia con el `renderer.js` real y un DOM simulado (27 aserciones) |
| `npm run check:search` | Comprueba el combo de búsqueda de Jira con el `renderer.js` real y un reloj simulado (10 aserciones) |
| `npm run check:bugs` | Comprueba la captura, el almacenamiento local y la bandeja de incidencias con los stubs headless (45 aserciones) |
| `npm run check:tasks` | Comprueba la pantalla de tareas: listado de tarjetas, modal de detalle, flujos de copia y metadatos con el `renderer.js` real y un DOM simulado (8 aserciones) |
| `npm run check:rename` | Comprueba que el renombrado conserva la configuración, las incidencias y las copias anteriores (7 aserciones) |
| `npm run check:updater` | Comprueba el botón **Buscar actualizaciones**: versión ya instalada, versión nueva, feed anterior y error del actualizador (10 aserciones) |
| `npm run check:updater-ui` | Comprueba el panel de actualizaciones de **Configuracion** (5 aserciones) |
| `npm run check:settings` | Comprueba los botones **Probar conexion** de **Configuracion** (7 aserciones) |
| `npm run check:version` | Comprueba que el panel **Acerca de** muestra la versión real de la aplicación y no un texto fijo (3 aserciones) |
| `npm run serve:dist` | Sirve `dist/` por HTTP para el actualizador. Usa `PORT` (por defecto 8080) |
| `npx electron scripts/make-icon.js` | Regenera `assets/icon.png` y `assets/icon.ico` desde `assets/destajo.svg` |
| `node scripts/make-icons-from-png.js` | Regenera `assets/icon.ico` (multi-resolución), `assets/icon-256.png` y `assets/icon-512.png` desde `assets/icon.png` |
| `node scripts/png-to-svg.js` | Convierte un PNG a SVG vectorial con `sharp` e `ImageTracerJS` |

## Generar el instalador

`npm run dist` genera en `dist/` el instalador `desTajo Setup <versión>.exe` (NSIS, asistido y por usuario), el blockmap `desTajo Setup <versión>.exe.blockmap`, la versión portable `desTajo <versión>.exe` y el metadato `latest.yml`. La versión se sube con `npm version <major|minor|patch>`: actualiza `package.json` y `package-lock.json`, crea el commit `chore(release): <versión>` y el tag `v<versión>`.

`npm run dist -- --publish always` compila y publica en un solo paso: electron-builder crea la release **en borrador** de GitHub, sube los cuatro archivos con los nombres con guiones (`desTajo-Setup-<versión>.exe`, `desTajo-<versión>.exe`, el blockmap y `latest.yml`) y necesita el token en `GH_TOKEN`. La release queda en borrador y hay que publicarla aparte, por ejemplo con `gh release edit v<versión> --draft=false --latest --title "desTajo v<versión>"`: electron-builder la nombra solo con el número de versión.

Si subes los archivos a mano, renómbralos con guiones: GitHub sustituye los espacios por puntos al subir un archivo, y `latest.yml` guarda el nombre del instalador con guiones. Si no coinciden, el actualizador busca un archivo que no existe y la actualización falla.

En Windows hay **un requisito del sistema**: al preparar sus herramientas, electron-builder extrae un archivador que contiene enlaces simbólicos. Si tu usuario no tiene privilegio para crearlos, el build falla siempre con:

```text
ERROR: Cannot create symbolic link : El cliente no dispone de un privilegio requerido
```

Aplica **una** de las dos opciones y vuelve a lanzar `npm run dist` (no hace falta limpiar nada):

1. Activar el **Modo de Desarrollador** (una vez): Ajustes → Sistema → Para desarrolladores → Modo de desarrollador. Seleccionarlo pide administrador.
2. O ejecutar la terminal **como Administrador** y lanzar `npm run dist` desde ahí.

Las descargas fallidas dejan restos en `%LOCALAPPDATA%\electron-builder\Cache\winCodeSign`; son inofensivos y se sobrescriben en el siguiente intento.

## Actualizaciones automáticas

La app usa `electron-updater`. Si el campo **URL de actualizaciones** de la configuración está vacío, el canal por defecto es la release más reciente de GitHub (`jlozanoDev/destajo`); si lo rellenas, se usa ese servidor con el proveedor genérico. La comprobación solo se ejecuta en la versión empaquetada.

Para publicar una versión:

1. `npm version minor` (o `major`/`patch`): sube la versión en `package.json` y `package-lock.json`, crea el commit `chore(release): <versión>` y el tag `v<versión>`.
2. `git push origin main --follow-tags`.
3. Con `GH_TOKEN` en el entorno, ejecuta `npm run dist -- --publish always`: compila el instalador, la versión portable, el blockmap y `latest.yml`, crea la release en borrador y sube los cuatro archivos.
4. Publica el borrador: `gh release edit v<versión> --draft=false --latest --title "desTajo v<versión>"`.
5. `latest.yml` es imprescindible: sin él el proveedor de GitHub no encuentra los metadatos de la versión y la comprobación falla.
6. Actualiza el enlace de **Descargar** en este README: es el primero que se queda viejo.

Para probarlo en local, `npm run serve:dist` expone esa carpeta en `http://localhost:8080/`; basta con apuntar el campo **URL de actualizaciones** a esa dirección.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `src/main/index.js` | Composition root: ventana, bandeja, ventana de captura y `app:version`; cablea las capas y no contiene reglas de negocio |
| `src/preload/` | Puentes tipados `window.api` de la ventana principal y de la de captura |
| `src/renderer/` | Interfaz: `index.html`, `renderer.js`, `styles.css` |
| `src/renderer/capture/` | Ventana de captura de incidencias, con su propio puente |
| `src/shared/contracts/` | Contratos IPC tipados que comparten main, preload y renderer |
| `src/domain/entities/` | Reglas puras: URLs, atajos, incidencias, issues, notificaciones, diffs |
| `src/application/` | Casos de uso, servicios y puertos (interfaces) de la aplicación |
| `src/interface-adapters/ipc/` | Adaptadores que traducen cada canal IPC a un caso de uso |
| `src/frameworks/` | Drivers concretos: repositorios JSON, clientes de Jira, GitLab y GitHub, y adaptadores de Electron (portapapeles, atajos, notificaciones, enlaces, actualizador) |
| `assets/` | Iconos y el SVG de origen |
| `scripts/` | Servidor de actualizaciones, generador de iconos y regresiones `check:*` |
| `tests/` | Pruebas de Vitest (`unit/`, `integration/`) y de Playwright (`e2e/`) |

### Arquitectura

La app sigue **Clean Architecture** con la dependencia siempre en un sentido:

```
dominio  ←  aplicación  ←  adaptadores de interfaz  ←  frameworks y drivers
```

- El **dominio** (`src/domain/entities/`) contiene solo reglas puras: no importa Electron, Node.js, el sistema de archivos, la red ni una interfaz de usuario.
- La **aplicación** (`src/application/`) contiene los casos de uso y los puertos que declaran qué necesita del exterior; nunca conoce un driver concreto.
- Los **adaptadores de interfaz** (`src/interface-adapters/ipc/`) son el único sitio que conoce un canal IPC.
- Los **frameworks y drivers** (`src/frameworks/`) implementan esos puertos: los repositorios JSON, los clientes de Jira, GitLab y GitHub y los adaptadores de Electron. Son la única capa que habla con el sistema operativo, y lo hace por un solo punto: `ElectronShellPort` es el único sitio del código que llama a `shell.openExternal` y a `shell.openPath`, y decide qué se permite (solo URLs `http`/`https` y solo carpetas dentro de la raíz de incidencias).
- El **proceso principal** (`src/main/index.js`) solo cablea las capas.

Toda la comunicación entre `main` y `renderer` pasa por contratos tipados en `src/shared/contracts/ipc.ts` y por el `contextBridge` del preload, de modo que el renderer nunca toca `fs`, `fetch` ni APIs de Electron.

Las capas limpias son CommonJS con tipos JSDoc (`tsconfig.clean.json` con `checkJs` estricto); los contratos y el preload son TypeScript. No se convierten a ESM: el arnés headless carga el proceso principal con un stub de `electron` en CommonJS.

## Limitaciones conocidas

- No hay linter. Las regresiones headless con Node y `assert` (`check:*`) conviven con la suite de Vitest y Playwright; el resto se verifica a mano ejecutando la app.
- El atajo global, la bandeja y el arranque con Windows los gestiona el sistema operativo: su lógica está cubierta por `check:bugs`, pero el comportamiento real (otra app en foco, el icono en el reloj) se comprueba a mano.
- Las incidencias son locales a cada equipo, en `bugs/<identificador>/`: no se sincronizan, no se suben a ningún sitio y la app no crea tareas en Jira.
- Jira Cloud no expone un feed de notificaciones fiable, así que la app escanea comentarios: hasta 100 issues y 10 páginas de comentarios por issue.
- El estado de lectura es local a cada equipo; no se sincroniza con Jira ni entre instalaciones.
- La app está pensada para una sola cuenta de Jira por equipo.
- La configuración y las incidencias siguen en `config.json` y `bugs/<id>/`. La migración a SQLite quedó aplazada: los repositorios están detrás de puertos, así que un adaptador nuevo no obliga a tocar el dominio ni los casos de uso.

## Documentación para agentes

- `AGENTS.md`: contrato corto y portable para cualquier agente.
- `.opencode/instructions.md`: mapa de arquitectura, contrato IPC y trampas conocidas. Se carga mediante `opencode.json`; reinicia OpenCode después de modificarlo.

## Licencia

MIT.
