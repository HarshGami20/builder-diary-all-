import pino from "pino";
import pinoPretty from "pino-pretty";

const isProduction = process.env.NODE_ENV === "production";

const options = {
  level: process.env.LOG_LEVEL ?? "info",
  redact: [
    "req.headers.authorization",
    "req.headers.cookie",
    "res.headers['set-cookie']",
  ],
};

export const logger = isProduction
  ? pino(options)
  : pino(
      options,
      pinoPretty({
        colorize: true,
        ignore: "pid,hostname",
      }),
    );
