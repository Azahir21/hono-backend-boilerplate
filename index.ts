import app from "./src";
import config from "./src/config";
import { ConsoleLogger, LogLevel } from "./src/utils/logger";

// Initialize logger for startup messages
const logger = new ConsoleLogger(config.log.level);

const server = {
  fetch: app.fetch,
  port: config.port,
};

logger.info(`🚀 Server starting...`);
logger.info(`📍 Environment: ${config.env}`);
logger.info(`🔧 Port: ${config.port}`);
logger.info(`📊 Log Level: ${LogLevel[config.log.level]}`);
logger.info(`✅ Server is ready at http://localhost:${config.port}`);
logger.info(`📖 API Documentation: http://localhost:${config.port}/api/v1/docs`);
logger.info(`🎯 GraphQL Playground: http://localhost:${config.port}/api/v1/graphql`);

export default server;