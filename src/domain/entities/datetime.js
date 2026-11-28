/**
 * Date formatting rules shared by the bug inbox and the issue copy flow.
 *
 * @param {string | null | undefined} value
 * @returns {string}
 */
function formatDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  return date.toLocaleString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

module.exports = { formatDateTime };
