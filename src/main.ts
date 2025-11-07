import "dotenv/config";
import "tsconfig-paths/register";
import { NestFactory } from "@nestjs/core";
import { initializeTransactionalContext } from "typeorm-transactional";
import { AppModule } from "./app.module";
import { Application } from "./application";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { ValidationPipe, BadRequestException } from "@nestjs/common";
import { join } from "path";
import { NestExpressApplication } from "@nestjs/platform-express";
import { Request, Response } from "express";

async function bootstrap(): Promise<void> {
  initializeTransactionalContext();

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: Application.applyCustomLogger(),
    abortOnError: true,
  });

  const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(",")
    : [
        "https://beta.dev.cedu.app",
        "http://cardinal-alb-public-1130134455.us-west-1.elb.amazonaws.com",
        "https://api.dev.cedu.app",
      ];

  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, Postman, etc.)
      if (!origin) return callback(null, true);

      console.log("allowedOrigins::",allowedOrigins);
      if (
        allowedOrigins.indexOf(origin) !== -1 ||
        allowedOrigins.includes("*")
      ) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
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
      exceptionFactory: (errors) => {
        // Return only the first error message
        if (errors.length > 0) {
          const firstError = errors[0];
          const firstConstraint = Object.values(
            firstError.constraints || {},
          )[0];
          const rawMessage =
            firstConstraint || "Invalid input provided in the request";
          const message =
            typeof rawMessage === "string"
              ? rawMessage
              : Array.isArray(rawMessage)
                ? (rawMessage as string[]).join(", ")
                : String(rawMessage);

          return new BadRequestException({
            statusCode: 400,
            message,
            error: "Bad Request",
          });
        }
        return new BadRequestException({
          statusCode: 400,
          message: "Invalid input provided in the request",
          error: "Bad Request",
        });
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

  const PORT = parseInt(process.env.PORT, 10);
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
}
bootstrap();
