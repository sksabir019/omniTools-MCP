/**
 * Structured logging configuration using Winston
 */
import winston from "winston";

// Define log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Define colors for each level
const colors = {
  error: "red",
  warn: "yellow",
  info: "green",
  http: "magenta",
  debug: "blue",
};

winston.addColors(colors);

// Define log format
const format = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss:ms" }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`
  )
);

// Define transports
const transports = [
  // Console output
  new winston.transports.Console(),
  
  // Error logs
  new winston.transports.File({
    filename: "logs/error.log",
    level: "error",
  }),
  
  // All logs
  new winston.transports.File({ filename: "logs/combined.log" }),
];

// Create logger instance
export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  levels,
  format,
  transports,
});

// Helper functions for common logging patterns
export const logToolCall = (toolName: string, args: any) => {
  logger.info(`Tool called: ${toolName}`, { args });
};

export const logToolSuccess = (toolName: string, duration: number) => {
  logger.info(`Tool success: ${toolName} (${duration}ms)`);
};

export const logToolError = (toolName: string, error: any) => {
  logger.error(`Tool error: ${toolName}`, { 
    error: error.message,
    stack: error.stack 
  });
};

export const logApiCall = (service: string, endpoint: string) => {
  logger.http(`API call: ${service} - ${endpoint}`);
};

export const logValidationError = (toolName: string, errors: any) => {
  logger.warn(`Validation failed: ${toolName}`, { errors });
};
