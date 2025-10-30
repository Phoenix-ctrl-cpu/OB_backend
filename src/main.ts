import "dotenv/config";
import "tsconfig-paths/register";
import { NestFactory } from "@nestjs/core";
import { initializeTransactionalContext } from "typeorm-transactional";
import { AppModule } from "./app.module";
import { Application } from "./application";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { ValidationPipe } from "@nestjs/common";
import { join } from "path";
import { NestExpressApplication } from "@nestjs/platform-express";

async function bootstrap(): Promise<void> {
  initializeTransactionalContext();

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: Application.applyCustomLogger(),
    abortOnError: true,
  });

  app.enableCors({
    origin: true,
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
    allowedHeaders: ["Content-Type", "Accept", "Authorization", "apiSecretKey"],
    credentials: true,
  });

  // Register root route before setting global prefix
  app.getHttpAdapter().get("/", (req, res) => {
    res.setHeader("Content-Type", "text/html");
    res.send("<html><body><h1>Welcome to Cardinal Education</h1></body></html>");
  });

  app.setGlobalPrefix("/api/cardinal-education-service/v1");

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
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
  console.warn(`Application running on port:: ${PORT}`);
  await app.listen(PORT);
}
bootstrap();
