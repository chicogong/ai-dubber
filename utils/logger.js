const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    this.logDir = path.join(__dirname, '../logs');
    this.ensureLogDir();
  }

  ensureLogDir() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  formatMessage(level, message, meta = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      ...meta
    };
    return JSON.stringify(logEntry) + '\n';
  }

  writeLog(level, message, meta = {}) {
    const today = new Date().toISOString().split('T')[0];
    const logFile = path.join(this.logDir, `${today}.log`);
    const logMessage = this.formatMessage(level, message, meta);

    // 异步写入，避免阻塞
    fs.appendFile(logFile, logMessage, (err) => {
      if (err) console.error('Failed to write log:', err);
    });

    // 同时输出到控制台（根据级别）
    if (level === 'error') {
      console.error(`[${level.toUpperCase()}]`, message, meta);
    } else if (level === 'warn') {
      console.warn(`[${level.toUpperCase()}]`, message, meta);
    } else {
      console.log(`[${level.toUpperCase()}]`, message, meta);
    }
  }

  info(message, meta = {}) {
    this.writeLog('info', message, meta);
  }

  warn(message, meta = {}) {
    this.writeLog('warn', message, meta);
  }

  error(message, meta = {}) {
    this.writeLog('error', message, meta);
  }

  debug(message, meta = {}) {
    if (process.env.NODE_ENV !== 'production') {
      this.writeLog('debug', message, meta);
    }
  }
}

module.exports = new Logger();