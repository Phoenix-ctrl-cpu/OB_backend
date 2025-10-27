import { Module } from "@nestjs/common";
import { TypeOrmModule, TypeOrmModuleOptions } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { addTransactionalDataSource } from "typeorm-transactional";
import { getDatabaseConfig, getEntities } from "./database.config";
import { ErrorCodes } from "../src/common/exception/error-codes";
import { AppException } from "../src/common/exception/app.exception";
import { CustomExceptionSource } from "../src/common/exception/custom-exception.types";

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory() {
        return DbConfig.getDbConf();
      },
      async dataSourceFactory(options) {
        if (!options) {
          throw new AppException(
            ErrorCodes.BAD_REQUEST_ERROR,
            new CustomExceptionSource("DbConfig", "dataSourceFactory"),
          );
        }
        return addTransactionalDataSource(new DataSource(options));
      },
      inject: [],
    }),
  ],
})

/**
 * Database Configuration Class
 */
export class DbConfig {
  /**
   * Get database configuration value from AppConfig we are fetching data on behalf of
   * key based on property path
   *
   * @returns TypeOrmModuleOptions which helps to set database connectivity
   */
  public static getDbConf(): TypeOrmModuleOptions {
    return {
      ...getDatabaseConfig(),
      synchronize: false, // Database First approach - no auto-sync
      migrationsRun: true, // Run migrations automatically on startup
      migrations: ["dist/database/migrations/*.js"], // Path to compiled migrations
      entities: getEntities(),
    };
  }

  /**
   * The function returns an array of entity classes.
   * @returns An array of entity classes is being returned.
   * @deprecated Use getEntities() from database.config.ts instead
   */
  public static getEntity() {
    return getEntities();
  }
}
