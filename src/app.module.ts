import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from "@nestjs/common";
import { APP_FILTER, APP_GUARD } from "@nestjs/core";
import { CommonExceptionValidateFilter } from "./common/exception/common.exception.filter";
import { JwtAuthenticationMiddleware } from "./middleware/jwtAuthentication.middleware";
import { DbConfig } from "../resources/db.config";
import { ApiKeyAuthenticationMiddleware } from "./middleware/apiKeyAuthentication.middleware";
import { UserModule } from "./modules/users/user.module";
import { PermissionModule } from "./modules/permissions/permission.module";
import { SubjectModule } from "./modules/subjects/subject.module";
import { IssueModule } from "./modules/issues/issue.module";
import { CategoryModule } from "./modules/categories/category.module";
import { HealthModule } from "./modules/health/health.module";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { AssignmentModule } from "./modules/assignments/assignment.module";
import { EmailModule } from "./modules/emails/email.module";
import { UserDetailsModule } from "./modules/user-details/user-details.module";
import { ExportModule } from "./modules/exports/export.module";

@Module({
  imports: [
    DbConfig,
    UserModule,
    PermissionModule,
    SubjectModule,
    IssueModule,
    CategoryModule,
    HealthModule,
    AssignmentModule,
    EmailModule,
    UserDetailsModule,
    ExportModule,
    ThrottlerModule.forRoot({
      ttl: 60, // Time window in seconds
      limit: 100, // Maximum number of requests per ttl
    }),
  ],
  controllers: [],
  providers: [
    {
      provide: APP_FILTER,
      useClass: CommonExceptionValidateFilter,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  constructor() {}
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ApiKeyAuthenticationMiddleware)
      .exclude(
        { path: "health/liveness", method: RequestMethod.GET },
        { path: "health/readiness", method: RequestMethod.GET },
        { path: "health", method: RequestMethod.GET },
      )
      .forRoutes("*");
    consumer
      .apply(JwtAuthenticationMiddleware)
      .exclude(
        { path: "user/login", method: RequestMethod.POST }, // User Login
        { path: "user/logout", method: RequestMethod.POST }, // User Logout
        { path: "user/forgot-password", method: RequestMethod.POST }, // User Forgot Password
        { path: "user/update-password", method: RequestMethod.POST }, // User Update Password
        { path: "public/email/having-trouble", method: RequestMethod.POST }, // Having Trouble Form Submission
        { path: "health/liveness", method: RequestMethod.GET },
        { path: "health/readiness", method: RequestMethod.GET },
        { path: "health", method: RequestMethod.GET },
      )
      .forRoutes("*");
  }
}
