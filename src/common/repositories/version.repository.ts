import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";
import { Version, ItemType } from "@common/entities/version.entity";
import { CustomLogger } from "@logger/custom-logger";

@Injectable()
export class VersionRepository {
  protected readonly logger = CustomLogger.create(VersionRepository.name);

  constructor(
    @InjectRepository(Version)
    protected readonly repository: Repository<Version>,
  ) {}

  /**
   * Create a new version record for any item type
   */
  async createVersion(versionData: {
    itemType: string;
    itemId: string;
    event: string;
    object: object;
    createdBy: string;
  }): Promise<Version> {
    this.logger.enter("createVersion");
    this.logger.debug(`Creating version: ${JSON.stringify(versionData)}`);

    try {
      const version = this.repository.create(versionData);
      const savedVersion = await this.repository.save(version);

      this.logger.debug(
        `Version created successfully with ID: ${savedVersion.id}`,
      );
      this.logger.exit("createVersion");
      return savedVersion;
    } catch (error) {
      this.logger.error(`Error creating version`, error);
      this.logger.exit("createVersion");
      throw error;
    }
  }

  /**
   * Get all versions for a specific item
   */
  async findVersionsByItem(
    itemTypes: string[],
    itemId: string,
  ): Promise<Version[]> {
    this.logger.enter("findVersionsByItem");
    this.logger.debug(
      `Finding versions for item type: ${itemTypes}, ID: ${itemId}`,
    );

    try {
      const versions = await this.repository.find({
        where: { itemType: In(itemTypes), itemId },
        order: { createdAt: "DESC" },
      });

      this.logger.debug(
        `Found ${versions.length} versions for ${itemTypes}:${itemId}`,
      );
      this.logger.exit("findVersionsByItem");
      return versions;
    } catch (error) {
      this.logger.error(
        `Error finding versions for ${itemTypes}:${itemId}`,
        error,
      );
      this.logger.exit("findVersionsByItem");
      throw error;
    }
  }

  /**
   * Get all versions for a specific session (convenience method)
   */
  async findVersionsBySessionId(sessionId: string): Promise<Version[]> {
    return this.findVersionsByItem(
      [ItemType.ASSIGNMENT_SESSION, ItemType.TUTORING_SESSION],
      sessionId,
    );
  }

  /**
   * Get a specific version by ID
   */
  async findVersionById(versionId: string): Promise<Version | null> {
    this.logger.enter("findVersionById");
    this.logger.debug(`Finding version with ID: ${versionId}`);

    try {
      const version = await this.repository.findOne({
        where: { id: versionId },
      });

      if (version) {
        this.logger.debug(`Version found: ${version.id}`);
      } else {
        this.logger.warn(`Version not found with ID: ${versionId}`);
      }

      this.logger.exit("findVersionById");
      return version;
    } catch (error) {
      this.logger.error(`Error finding version by ID`, error);
      this.logger.exit("findVersionById");
      throw error;
    }
  }

  /**
   * Get versions by event type
   */
  async findVersionsByEvent(
    itemType: string,
    itemId: string,
    event: string,
  ): Promise<Version[]> {
    this.logger.enter("findVersionsByEvent");
    this.logger.debug(
      `Finding versions for ${itemType}:${itemId} with event: ${event}`,
    );

    try {
      const versions = await this.repository.find({
        where: { itemType, itemId, event },
        order: { createdAt: "DESC" },
      });

      this.logger.debug(
        `Found ${versions.length} versions with event ${event}`,
      );
      this.logger.exit("findVersionsByEvent");
      return versions;
    } catch (error) {
      this.logger.error(
        `Error finding versions by event for ${itemType}:${itemId}`,
        error,
      );
      this.logger.exit("findVersionsByEvent");
      throw error;
    }
  }
}
