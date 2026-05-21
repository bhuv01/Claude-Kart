const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    process.env.NODE_ENV === 'production'
      ? winston.format.json()
      : winston.format.combine(
          winston.format.colorize(),
          winston.format.simple()
        )
  ),
  defaultMeta: {
    service: 'claude-kart-backend',
    pod: process.env.POD_NAME,
    namespace: process.env.POD_NAMESPACE,
  },
  transports: [new winston.transports.Console()],
});

module.exports = { logger };
