/**
 * Custom logger implementation to replace NRF library Logger
 * Now integrates with log-config.yaml
 */
import * as fs from "node:fs";
import * as path from "node:path";
import * as yaml from "yaml";
import { LoggerConfig } from "@common/types/logger.type";
import { CustomException } from "@exception/custom-exception.types";

export class CustomLogger {
  private static readonly ANSI_ESCAPE_CODE_REGEX = /\x1b\[[0-9;]*m/g;
  private readonly context: string;
  private readonly config: LoggerConfig;

  constructor(context: string) {
    this.context = context;
    this.config = this.loadLogConfig();
  }

  private loadLogConfig(): LoggerConfig {
    try {
      const configPath = path.join(
        process.cwd(),
        "resources",
        "log-config.yaml",
      );
      const configFile = fs.readFileSync(configPath, "utf8");
      return yaml.parse(configFile) as LoggerConfig;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      console.warn(
        `Failed to load log-config.yaml, using default configuration: ${errorMessage}`,
      );
      return this.getDefaultConfig();
    }
  }

  private getDefaultConfig(): LoggerConfig {
    return {
      logger: {
        handler: {
          console: {
            level: "debug",
            format: "YYYY-MM-DD HH:mm:ss",
            colorize: { all: true, colors: {} },
          },
          file: [
            {
              level: "debug",
              dirname: "logs",
              filename: "cardinal-education",
              extension: ".log",
              zippedArchive: true,
              maxSize: "20m",
            },
          ],
          formatter:
            'info.label +" - "+ info.timestamp +" [" + info.level + "] ["+ ((info.context) ? info.context : "None") + "] ["+((info.stack) ? info.stack : "None")+"] "+ info.message ',
        },
      },
    };
  }

  private formatTimestamp(): string {
    const now = new Date();
    const format = this.config.logger?.handler?.console?.format;

    return format
      .replace("YYYY", now.getFullYear().toString())
      .replace("MM", (now.getMonth() + 1).toString().padStart(2, "0"))
      .replace("DD", now.getDate().toString().padStart(2, "0"))
      .replace("HH", now.getHours().toString().padStart(2, "0"))
      .replace("mm", now.getMinutes().toString().padStart(2, "0"))
      .replace("ss", now.getSeconds().toString().padStart(2, "0"));
  }

  private getColorCode(level: string): string {
    const colors: { [key: string]: string } =
      this.config.logger?.handler?.console?.colorize?.colors || {};
    const colorMap: { [key: string]: string } = {
      yellow: "\x1b[33m",
      green: "\x1b[32m",
      "bold red": "\x1b[1m\x1b[31m",
      "bold inverse red": "\x1b[1m\x1b[7m\x1b[31m",
      cyan: "\x1b[36m",
      reset: "\x1b[0m",
    };

    return (
      colorMap[colors[level as keyof typeof colors] || "reset"] ||
      colorMap["reset"]
    );
  }

  private shouldLog(level: string): boolean {
    const configLevel = this.config.logger?.handler?.console?.level || "debug";
    const levels = ["error", "warn", "info", "debug", "verbose"];
    const configIndex = levels.indexOf(configLevel);
    const messageIndex = levels.indexOf(level);

    return messageIndex <= configIndex;
  }

  private logToFile(level: string, message: string): void {
    const fileConfig = this.config.logger?.handler?.file?.[0];
    if (!fileConfig) return;

    try {
      // Ensure logs directory exists
      const logDir = path.join(process.cwd(), fileConfig.dirname);
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
      }

      // Use the same formatter but without colors for file logging
      const logMessage = this.formatMessage(level, message, false) + "\n";

      // Create filename with date
      const today = new Date().toISOString().split("T")[0];
      const filename = `${fileConfig.filename}-${today}${fileConfig.extension}`;
      const filepath = path.join(logDir, filename);

      fs.appendFileSync(filepath, logMessage);
    } catch (error) {
      console.error("Failed to write to log file:", error);
    }
  }

  private formatMessage(
    level: string,
    message: string,
    useColors: boolean = true,
  ): string {
    const timestamp = this.formatTimestamp();
    const colorCode = useColors ? this.getColorCode(level) : "";
    const resetCode = useColors ? "\x1b[0m" : "";

    // Get the formatter from config or use default
    const formatterValue = this.config.logger?.handler?.formatter;
    const formatter: string | undefined =
      typeof formatterValue === "string" ? formatterValue : undefined;

    // Create info object similar to winston format
    const info = {
      label: "cardinal-education",
      timestamp: timestamp,
      level: useColors
        ? `${colorCode}${level.toUpperCase()}${resetCode}`
        : level.toUpperCase(),
      context: this.context,
      message: message,
      stack: null, // Can be enhanced later for error stack traces
    };

    // Apply the formatter
    try {
      // Parse the formatter string and replace variables
      if (!formatter || typeof formatter !== "string") {
        throw new Error("Formatter is not a valid string");
      }

      // At this point, formatter is guaranteed to be a string
      // TypeScript needs explicit assertion due to optional chaining inference
      const formatterStr = String(formatter);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      let formattedMessage: string = formatterStr
        .replaceAll("info.label", info.label)
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
        .replaceAll("info.timestamp", info.timestamp)
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
        .replaceAll("info.level", info.level)
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
        .replaceAll("info.message", info.message)
        // Handle ternary operators for context
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
        .replaceAll(
          '((info.context) ? info.context : "None")',
          info.context || "None",
        )
        // Handle ternary operators for stack
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
        .replaceAll(
          '((info.stack) ? info.stack : "None")',
          (info.stack as string) || "None",
        )
        // Clean up the string concatenation syntax
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
        .replaceAll('" +\n"', " ")
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
        .replaceAll('" +\n"', " ")
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
        .replaceAll('" +\n"', " ");
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      formattedMessage = formattedMessage.trim();

      // Remove ANSI color codes for file logging
      if (!useColors) {
        formattedMessage = formattedMessage.replace(
          CustomLogger.ANSI_ESCAPE_CODE_REGEX,
          "",
        );
      }

      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return formattedMessage;
    } catch (error) {
      // Fallback to default format if formatter fails
      // Use console.error directly to avoid recursion in logger
      console.error(
        `[${this.context}] Failed to format log message:`,
        error instanceof Error ? error.message : String(error),
      );
      return `${colorCode}${timestamp} [${level.toUpperCase()}] [${this.context}] ${message}${resetCode}`;
    }
  }

  private logMessage(
    level: string,
    message: string,
    useColors: boolean = true,
  ): void {
    if (!this.shouldLog(level)) return;

    const logMessage = this.formatMessage(level, message, useColors);

    // Console logging
    switch (level) {
      case "error":
        console.error(logMessage);
        break;
      case "warn":
        console.warn(logMessage);
        break;
      case "info":
        console.info(logMessage);
        break;
      case "debug":
        console.debug(logMessage);
        break;
      default:
        console.log(logMessage);
    }

    // File logging
    this.logToFile(level, message);
  }

  enter(methodName: string): void {
    this.logMessage("info", `[ENTER] ${methodName}`);
  }

  exit(methodName: string): void {
    this.logMessage("info", `[EXIT] ${methodName}`);
  }

  debug(message: string): void {
    this.logMessage("debug", message);
  }

  info(message: string): void {
    this.logMessage("info", message);
  }

  warn(message: string): void {
    this.logMessage("warn", message);
  }

  error(messageOrError: string | CustomException, error?: unknown): void {
    if (typeof messageOrError === "string" && error !== undefined) {
      this.logMessage("error", `${messageOrError}`, false);
      console.error("Error details:", error);
    } else if (messageOrError instanceof Error) {
      this.logMessage("error", messageOrError.message, false);
      console.error("Error details:", messageOrError);
    } else {
      this.logMessage("error", "Error occurred", false);
      console.error("Error details:", messageOrError);
    }
  }

  log(message: string): void {
    this.logMessage("info", `[LOG] ${message}`);
  }

  verbose(message: string): void {
    this.logMessage("verbose", message);
  }

  static create(context: string): CustomLogger {
    return new CustomLogger(context);
  }
}
