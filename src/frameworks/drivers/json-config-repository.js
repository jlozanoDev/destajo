const fs = require('fs');
const path = require('path');

/**
 * @typedef {import('../../application/ports/config-repository').ConfigRepository} ConfigRepository
 * @typedef {import('../../application/ports/config-repository').StoredConfig} StoredConfig
 */

/**
 * Stores the configuration in a JSON file, the format desTajo has always used.
 * A later SQLite adapter can implement the same port without touching the use
 * cases.
 */
class JsonConfigRepository {
  /**
   * @param {string} filePath
   */
  constructor(filePath) {
    this.filePath = filePath;
  }

  /**
   * @returns {StoredConfig | null}
   */
  read() {
    try {
      const raw = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(raw);
    } catch (err) {
      return null;
    }
  }

  /**
   * @param {StoredConfig} config
   * @returns {void}
   */
  write(config) {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(config, null, 2), 'utf-8');
  }
}

module.exports = { JsonConfigRepository };
