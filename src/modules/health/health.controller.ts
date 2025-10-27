import { Controller, Get, UseGuards } from "@nestjs/common";
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
  MemoryHealthIndicator,
  DiskHealthIndicator,
} from "@nestjs/terminus";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
} from "@nestjs/swagger";
import { SkipThrottle } from "@nestjs/throttler";
import { RoleGuard } from "@common/guards/role.guard";
import { PermissionGuard } from "@common/guards/permission.guard";
import { BaseController } from "src/common/controller/base.controller";

@ApiTags("Health")
@Controller("health")
@SkipThrottle() // Skip rate limiting for health checks
@ApiSecurity("accessToken")
@ApiSecurity("apiSecretKey")
@UseGuards(PermissionGuard, RoleGuard)
export class HealthController extends BaseController {
  constructor(
    private health: HealthCheckService,
    private db: TypeOrmHealthIndicator,
    private memory: MemoryHealthIndicator,
    private disk: DiskHealthIndicator,
  ) {
    super(HealthController.name);
  }

  @Get()
  @HealthCheck()
  @ApiOperation({ summary: "Check application health status" })
  @ApiResponse({
    status: 200,
    description: "Application is healthy",
  })
  @ApiResponse({
    status: 503,
    description: "Application is unhealthy",
  })
  check() {
    return this.health.check([
      // Database health check
      () => this.db.pingCheck("database"),
      // Memory health check (heap should not exceed 150MB)
      () => this.memory.checkHeap("memory_heap", 150 * 1024 * 1024),
      // Memory RSS check (should not exceed 300MB)
      () => this.memory.checkRSS("memory_rss", 300 * 1024 * 1024),
      // Disk health check (should have at least 50% free disk space)
      () =>
        this.disk.checkStorage("storage", {
          path: "/",
          thresholdPercent: 0.5,
        }),
    ]);
  }

  @Get("liveness")
  @HealthCheck()
  @ApiOperation({ summary: "Liveness probe - Check if application is running" })
  @ApiResponse({
    status: 200,
    description: "Application is alive",
  })
  checkLiveness() {
    return this.health.check([
      // Simple check to see if the app is running
      () => this.memory.checkHeap("memory_heap", 500 * 1024 * 1024),
    ]);
  }

  @Get("readiness")
  @HealthCheck()
  @ApiOperation({
    summary: "Readiness probe - Check if application is ready to serve traffic",
  })
  @ApiResponse({
    status: 200,
    description: "Application is ready",
  })
  @ApiResponse({
    status: 503,
    description: "Application is not ready",
  })
  checkReadiness() {
    return this.health.check([
      // Check if database is ready
      () => this.db.pingCheck("database"),
    ]);
  }
}
