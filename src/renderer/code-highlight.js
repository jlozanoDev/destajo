/**
 * Resaltado de sintaxis ligero para fragmentos de codigo de incidencias.
 *
 * No depende de librerias externas para evitar dependencias de runtime y
 * problemas de CSP. Escapa el HTML antes de envolver tokens en <span>,
 * por lo que es seguro inyectar el resultado con innerHTML en un contenedor
 * de vista previa (el texto de entrada sigue siendo el textarea original).
 *
 * @param {string} text - Texto plano del fragmento de codigo.
 * @param {string} type - 'plain' | 'trace' | 'php' | 'js'.
 * @returns {string} HTML con spans de color para los tokens detectados.
 */

/** Escapa caracteres HTML para evitar inyección al usar innerHTML. */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/** Clases CSS usadas por el resaltado. */
const TOKEN_CLS = {
  plain: 'code-token code-plain',
  tracePath: 'code-token code-trace-path',
  traceKeyword: 'code-token code-trace-keyword',
  phpTag: 'code-token code-php-tag',
  phpVar: 'code-token code-php-var',
  phpKeyword: 'code-token code-php-keyword',
  phpString: 'code-token code-php-string',
  phpComment: 'code-token code-php-comment',
  jsKeyword: 'code-token code-js-keyword',
  jsString: 'code-token code-js-string',
  jsComment: 'code-token code-js-comment',
  jsNumber: 'code-token code-js-number',
};

function highlightPlain(text) {
  return escapeHtml(text);
}

function highlightTrace(text) {
  let html = escapeHtml(text);
  // Rutas de archivo con numeros de linea: /ruta/archivo.js:12:34
  html = html.replace(
    /(\/[\w\-./]+(?::\d+){1,3})/g,
    `<span class="${TOKEN_CLS.tracePath}">$1</span>`
  );
  // Palabras clave de traza de pila
  html = html.replace(
    /\b(Error|Exception|Panic|Fatal|at |in |caused by|ReferenceError|TypeError|SyntaxError)/gi,
    `<span class="${TOKEN_CLS.traceKeyword}">$1</span>`
  );
  return html;
}

function highlightPhp(text) {
  let html = escapeHtml(text);
  // Etiquetas de apertura/cierre PHP (ya escapadas: &lt;?php, ?&gt;)
  html = html.replace(
    /(&lt;\?php|\?&gt;)/g,
    `<span class="${TOKEN_CLS.phpTag}">$1</span>`
  );
  // Variables PHP: $var
  html = html.replace(/(\$\w+)/g, `<span class="${TOKEN_CLS.phpVar}">$1</span>`);
  // Palabras clave PHP
  html = html.replace(
    /\b(function|if|else|elseif|return|echo|print|while|for|foreach|switch|case|break|continue|try|catch|throw|class|public|private|protected|static|const|new|array|isset|empty|unset|global|use|namespace|require|include|abstract|final|interface|implements|extends|yield)/gi,
    `<span class="${TOKEN_CLS.phpKeyword}">$1</span>`
  );
  // Strings simples (doble o simple comilla)
  html = html.replace(
    /('([^'\\]*|\\.)*'|"([^"\\]*|\\.)*")/g,
    `<span class="${TOKEN_CLS.phpString}">$1</span>`
  );
  // Comentarios // y /* */
  html = html.replace(
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g,
    `<span class="${TOKEN_CLS.phpComment}">$1</span>`
  );
  return html;
}

function highlightJs(text) {
  let html = escapeHtml(text);
  // Palabras clave JavaScript
  html = html.replace(
    /\b(function|const|let|var|return|if|else|for|while|do|switch|case|break|continue|try|catch|throw|class|extends|import|export|from|default|async|await|new|this|typeof|instanceof|null|true|false|undefined|yield|super)/gi,
    `<span class="${TOKEN_CLS.jsKeyword}">$1</span>`
  );
  // Strings (simples, dobles, template literals)
  html = html.replace(
    /('([^'\\]*|\\.)*'|"([^"\\]*|\\.)*"|`([^`\\]*|\\.)*`)/g,
    `<span class="${TOKEN_CLS.jsString}">$1</span>`
  );
  // Comentarios // y /* */
  html = html.replace(
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g,
    `<span class="${TOKEN_CLS.jsComment}">$1</span>`
  );
  // Numeros
  html = html.replace(/(\b\d+\.?\d*\b)/g, `<span class="${TOKEN_CLS.jsNumber}">$1</span>`);
  return html;
}

/**
 * Aplica resaltado segun el tipo.
 * @param {string} text
 * @param {'plain' | 'trace' | 'php' | 'js'} type
 * @returns {string}
 */
function highlightCode(text, type) {
  switch (type) {
    case 'trace':
      return highlightTrace(text);
    case 'php':
      return highlightPhp(text);
    case 'js':
      return highlightJs(text);
    case 'plain':
    default:
      return highlightPlain(text);
  }
}

module.exports = { highlightCode, escapeHtml };
