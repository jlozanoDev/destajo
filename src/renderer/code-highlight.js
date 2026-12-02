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
  const escaped = escapeHtml(text);
  // Tokenizador simple: escanea el texto caracter por caracter.
  const keywords = new Set([
    'function', 'const', 'let', 'var', 'return', 'if', 'else', 'for', 'while', 'do',
    'switch', 'case', 'break', 'continue', 'try', 'catch', 'throw', 'class', 'extends',
    'import', 'export', 'from', 'default', 'async', 'await', 'new', 'this', 'typeof',
    'instanceof', 'null', 'true', 'false', 'undefined', 'yield', 'super',
  ]);
  const isWordChar = (ch) => /[A-Za-z0-9_$]/.test(ch);
  let i = 0, n = escaped.length, out = '';
  while (i < n) {
    const ch = escaped[i];
    // Comentarios de línea //
    if (ch === '/' && i + 1 < n && escaped[i + 1] === '/') {
      let j = i + 2;
      while (j < n && escaped[j] !== '\n') j++;
      out += `<span class="${TOKEN_CLS.jsComment}">${escaped.slice(i, j)}</span>`;
      i = j;
      continue;
    }
    // Comentarios de bloque /* */
    if (ch === '/' && i + 1 < n && escaped[i + 1] === '*') {
      let j = i + 2;
      while (j + 1 < n && !(escaped[j] === '*' && escaped[j + 1] === '/')) j++;
      j += 2;
      out += `<span class="${TOKEN_CLS.jsComment}">${escaped.slice(i, j)}</span>`;
      i = j;
      continue;
    }
    // Strings: '...', "...", `...`
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch;
      let j = i + 1;
      while (j < n) {
        if (escaped[j] === '\\') { j += 2; continue; }
        if (escaped[j] === quote) { j++; break; }
        j++;
      }
      out += `<span class="${TOKEN_CLS.jsString}">${escaped.slice(i, j)}</span>`;
      i = j;
      continue;
    }
    // Números
    if (/\d/.test(ch)) {
      let j = i;
      while (j < n && /[\d.]/.test(escaped[j])) j++;
      out += `<span class="${TOKEN_CLS.jsNumber}">${escaped.slice(i, j)}</span>`;
      i = j;
      continue;
    }
    // Identificadores / keywords
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i;
      while (j < n && isWordChar(escaped[j])) j++;
      const word = escaped.slice(i, j);
      if (keywords.has(word)) {
        out += `<span class="${TOKEN_CLS.jsKeyword}">${word}</span>`;
      } else {
        out += word;
      }
      i = j;
      continue;
    }
    // Cualquier otro carácter (operadores, paréntesis, etc.)
    out += ch;
    i++;
  }
  return out;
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
