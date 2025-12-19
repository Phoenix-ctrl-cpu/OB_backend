import "dotenv/config";
import "tsconfig-paths/register";
import { NestFactory } from "@nestjs/core";
import { initializeTransactionalContext } from "typeorm-transactional";
import { AppModule } from "./app.module";
import { Application } from "./application";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { ValidationPipe } from "@nestjs/common";
import { join } from "node:path";
import { NestExpressApplication } from "@nestjs/platform-express";
import { Request, Response } from "express";
import { AppException } from "./common/exception/app.exception";
import { ErrorCodes } from "./common/exception/error-codes";
import { CustomExceptionSource } from "./common/exception/custom-exception.types";
import compression from "compression";

(async () => {
  initializeTransactionalContext();

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: Application.applyCustomLogger(),
    abortOnError: true,
  });

  app.use(compression());

  // Parse ALLOWED_ORIGINS from environment variables with error handling
  let allowedOrigins: string[] = [];
  if (process.env.ALLOWED_ORIGINS) {
    try {
      allowedOrigins = JSON.parse(process.env.ALLOWED_ORIGINS) as string[];
      // Ensure it's an array
      if (!Array.isArray(allowedOrigins)) {
        console.warn(
          "⚠️  ALLOWED_ORIGINS is not an array, defaulting to empty array",
        );
        allowedOrigins = [];
      }
    } catch (error) {
      console.error(
        "❌ Failed to parse ALLOWED_ORIGINS from environment variables:",
        error instanceof Error ? error.message : String(error),
      );
      console.warn("⚠️  Defaulting to empty allowed origins array");
      allowedOrigins = [];
    }
  }

  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, Postman, etc.)
      if (!origin) {
        callback(null, true);
        return;
      }

      if (allowedOrigins.includes(origin) || allowedOrigins.includes("*")) {
        callback(null, true);
      } else {
        // Deny request by returning null and false (don't throw error)
        callback(null, false);
      }
    },
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
    allowedHeaders: [
      "Content-Type",
      "Accept",
      "Authorization",
      "apiSecretKey",
      "Apisecretkey",
    ],
    credentials: true,
  });

  // Register root route before setting global prefix
  app.getHttpAdapter().get("/", (req: Request, res: Response) => {
    res.setHeader("Content-Type", "text/html");
    res.send(
      "<html><body><h1>Welcome to Cardinal Education</h1></body></html>",
    );
  });

  app.setGlobalPrefix("/api/cardinal-education-service/v1");

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      skipMissingProperties: false, // Ensure missing properties are validated
      exceptionFactory: (errors) => {
        // Return only the first error message
        if (errors.length > 0) {
          const firstError = errors[0];
          const propertyName = firstError.property;

          // Get the first constraint message
          const constraints = firstError.constraints || {};
          const constraintKeys = Object.keys(constraints);
          const firstConstraint =
            constraintKeys.length > 0 ? constraints[constraintKeys[0]] : null;

          // Build the error message
          let message: string;
          if (firstError.value === undefined || firstError.value === null) {
            message = firstConstraint || `${propertyName} is required`;
          } else {
            const rawMessage =
              firstConstraint || `Invalid value for ${propertyName}`;
            if (typeof rawMessage === "string") {
              message = rawMessage;
            } else if (Array.isArray(rawMessage)) {
              message = (rawMessage as string[]).join(", ");
            } else {
              message = String(rawMessage);
            }
          }

          // Throw AppException to maintain consistent error format
          throw new AppException(
            {
              errorCode: ErrorCodes.BAD_REQUEST_ERROR.errorCode,
              statusCode: ErrorCodes.BAD_REQUEST_ERROR.statusCode,
              errorMessage: message,
            },
            new CustomExceptionSource("ValidationPipe", "validate"),
          );
        }
        // Fallback error
        throw new AppException(
          {
            errorCode: ErrorCodes.BAD_REQUEST_ERROR.errorCode,
            statusCode: ErrorCodes.BAD_REQUEST_ERROR.statusCode,
            errorMessage: "Invalid input provided in the request",
          },
          new CustomExceptionSource("ValidationPipe", "validate"),
        );
      },
    }),
  );

  /**
   * Configures the Swagger API documentation for CRUD Operations.
   * @class
   */
  const config = new DocumentBuilder()
    .setTitle("Cardinal Education")
    .setDescription("The Cardinal Education Service")
    .addApiKey(
      { type: "apiKey", name: "apiSecretKey", in: "header" },
      "apiSecretKey",
    )
    .addBearerAuth(
      { type: "http", scheme: "bearer", bearerFormat: "JWT", in: "header" },
      "accessToken",
    )
    .setVersion("1.0")
    .addTag("APIs list")
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("/api/cardinal-education-service", app, document);

  Application.setApp(app);

  const documentationPath = join(process.cwd(), "documentation");
  // Serve Compodoc static documentation
  app.useStaticAssets(documentationPath, {
    prefix: "/api/compodoc/",
  });

  const PORT = Number.parseInt(process.env.PORT, 10);
  await app.listen(PORT);

  // Console log important URLs for easy access
  const baseUrl = `http://localhost:${PORT}`;
  console.log("\n" + "=".repeat(60));
  console.log("🚀 Cardinal Education API Server Started Successfully!");
  console.log("=".repeat(60));
  console.log(`📍 Server URL:           ${baseUrl}`);
  console.log(
    `📚 Swagger Docs:         ${baseUrl}/api/cardinal-education-service`,
  );
  console.log(
    `💚 Health Check:         ${baseUrl}/api/cardinal-education-service/v1/health`,
  );
  console.log(
    `🔍 Liveness Probe:       ${baseUrl}/api/cardinal-education-service/v1/health/liveness`,
  );
  console.log(
    `✅ Readiness Probe:      ${baseUrl}/api/cardinal-education-service/v1/health/readiness`,
  );
  console.log("=".repeat(60) + "\n");
})();
