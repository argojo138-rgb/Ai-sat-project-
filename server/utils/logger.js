const logger = {
  info: (msg, ...args) => console.log(`[AEGIS INFO] ${new Date().toISOString()} - ${msg}`, ...args),
  warn: (msg, ...args) => console.warn(`[AEGIS WARN] ${new Date().toISOString()} - ${msg}`, ...args),
  error: (msg, ...args) => console.error(`[AEGIS ERR ] ${new Date().toISOString()} - ${msg}`, ...args),
};

module.exports = logger;
