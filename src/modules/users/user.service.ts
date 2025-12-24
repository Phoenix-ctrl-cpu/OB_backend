import { Injectable } from "@nestjs/common";
import { CustomLogger } from "@logger/custom-logger";
import { UserRepository } from "./repositories/user.repository";
import * as bcryptLib from "bcrypt";
import { JwtAuthUtil } from "@common/auth/jwt-auth.util";
import { DataSource, EntityManager } from "typeorm";
import { formatTimestampToPST } from "@utility/time.utility";

// Type definitions for bcrypt until @types/bcrypt is installed
interface BcryptModule {
  hash(data: string, saltOrRounds: string | number): Promise<string>;
  compare(data: string, encrypted: string): Promise<boolean>;
}

// Type-safe bcrypt wrapper
const bcrypt = bcryptLib as BcryptModule;
import { EmailService } from "../email/email.service";
import * as crypto from "node:crypto";
import { AppConfig } from "../../app.config";
import { UserType, UserStatus } from "@common/enums/user.enums";
import {
  PASSWORD_RESET_SUCCESSFULLY,
  PASSWORD_UPDATED_SUCCESSFULLY,
  PASSWORD_RESET_EMAIL_SENT,
  USER_ACTIVATED_SUCCESSFULLY,
  USER_DEACTIVATED_SUCCESSFULLY,
} from "@message/error.messages";
import { ErrorCodes } from "@exception/error-codes";
import { AppException } from "@exception/app.exception";
import { CustomExceptionSource } from "@exception/custom-exception.types";
import { DatabaseErrorHandlerService } from "@common/services/database-error-handler.service";
import { UserDetailsService } from "../user-details/user-details.service";
import {
  CreateUserWithDetailsDto,
  mapUserToResponseDto,
  mapPaginatedUsersToResponseDto,
  UpdateUserWithDetailsDto,
  UserResponseDto,
} from "./dto/user.dto";
import { JwtUser } from "@common/types/jwt-user.type";

import { User } from "@userEntities/user.entity";
import { Student } from "@userEntities/student.entity";
import { Parent } from "@userEntities/parent.entity";
import { UserDetails } from "@userDetailsEntities/user-details.entity";
import { CreateUserDetailsDto } from "../user-details/dto/user-details.dto";
import { PermissionService } from "../permissions/services/permission.service";
import { RoleResponseDto } from "../permissions/dto";
import { PaginationConfig } from "@common/config/pagination.config";
import { UserSearchPaginationDto } from "@common/dto/pagination.dto";
import { UserRole } from "@permissionEntities/user-role.entity";
import { Role } from "@permissionEntities/role.entity";
import {
  ParentSearchResultDto,
  StudentSearchResultDto,
  TutorSearchResultDto,
  AssignmentSearchResultDto,
} from "@userDtos/global-search.dto";
import { Assignment } from "@assignmentEntities/assignment.entity";
import { AssignmentService } from "../assignments/assignment.service";

@Injectable()
export class UserService {
  private readonly logger = CustomLogger.create(UserService.name);
  constructor(
    private readonly userRepository: UserRepository,
    private readonly emailService: EmailService,
    private readonly databaseErrorHandler: DatabaseErrorHandlerService,
    private readonly userDetailsService: UserDetailsService,
    private readonly permissionService: PermissionService,
    private readonly dataSource: DataSource,
    private readonly assignmentService: AssignmentService,
  ) {}

  /**
   * Common method to send password change notifications to user and all admins
   * @param user - The user whose password was changed
   * @param changeType - Type of password change (user-initiated, admin-reset, forgot-password)
   * @param changedByAdminEmail - Email of admin who changed it (optional, for admin-reset)
   * @param plainPassword - The plain text password to include in email (optional)
   * @returns Promise<void>
   */
  private async sendPasswordChangeNotifications(
    user: User,
    changeType: "user-initiated" | "admin-reset" | "forgot-password",
    changedByAdminEmail?: string,
    plainPassword?: string,
  ): Promise<void> {
    try {
      const timestamp = formatTimestampToPST(new Date());

      // Send email to the user
      await this.emailService.sendPasswordChangeNotification({
        firstName: user.firstName,
        email: user.email,
        changeType,
        changedBy: changedByAdminEmail,
        timestamp,
        newPassword: plainPassword,
      });

      await this.emailService.sendAdminPasswordChangeNotification({
        targetUserEmail: user.email,
        targetUserFirstName: user.firstName,
        changedByAdminEmail: changedByAdminEmail || user.email,
        timestamp,
        newPassword: plainPassword || "N/A", // Always include password
      });

      let context = "";
      if (changeType === "admin-reset") {
        context = ` (changed by admin: ${changedByAdminEmail})`;
      } else if (changeType === "forgot-password") {
        context = " (via forgot password flow)";
      }
      this.logger.debug(
        `Password change notifications sent for user: ${user.email}${context}`,
      );
    } catch (emailError: unknown) {
      // Log email error but don't fail the password change
      this.logger.error(
        `Failed to send password change notification emails: ${(emailError as Error).message}`,
        emailError,
      );
    }
  }

  async createUser(data: Partial<User>): Promise<User> {
    this.logger.enter("createUser");

    try {
      // Store plain password before hashing (needed for tutor emails)
      const plainPassword = data.password;
      const isTutor = data.type === UserType.TUTOR || !data.type;

      // Hash password before saving
      if (data.password) {
        data.password = await bcrypt.hash(data.password, 10);
      }

      // Set default values for new fields
      if (!data.type) {
        data.type = UserType.TUTOR;
      }
      if (!data.status) {
        data.status = UserStatus.ACTIVE;
      }
      if (!data.signInCount) {
        data.signInCount = 0;
      }
      if (!data.isDeleted) {
        data.isDeleted = false;
      }

      const newUser = await this.userRepository.createUser(data);

      // Send emails based on user type
      if (isTutor && plainPassword) {
        // Send tutor welcome email with password
        try {
          await this.emailService.sendTutorWelcomeEmail({
            firstName: newUser.firstName,
            email: newUser.email,
            password: plainPassword,
          });
          this.logger.debug(`Tutor welcome email sent to ${newUser.email}`);
        } catch (emailError: unknown) {
          this.logger.error(
            `Failed to send tutor welcome email: ${(emailError as Error).message}`,
            emailError,
          );
          // Don't fail user creation if email fails
        }

        // Send admin notification about new tutor joining
        try {
          const timestamp = formatTimestampToPST(new Date());

          // Prepare admin notifications in parallel
          await this.emailService.sendAdminTutorJoiningNotification({
            tutorFirstName: newUser.firstName,
            tutorLastName: newUser.lastName,
            tutorEmail: newUser.email,
            tutorPassword: plainPassword,
            timestamp,
          });
          this.logger.debug(`Admin tutor joining notification sent to admin`);
        } catch (emailError: unknown) {
          this.logger.error(
            `Failed to send admin tutor joining notification: ${(emailError as Error).message}`,
            emailError,
          );
          // Don't fail user creation if email fails
        }
      }

      this.logger.exit("createUser");
      return newUser;
    } catch (error: unknown) {
      this.logger.error(
        `Error creating user: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("createUser");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "createUser",
        this.constructor.name,
      );
    }
  }

  async getAllUsers(): Promise<User[]> {
    this.logger.enter("getAllUsers");
    try {
      const users = await this.userRepository.findAll();
      this.logger.exit("getAllUsers");
      return users;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting all users: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAllUsers");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllUsers",
        this.constructor.name,
      );
    }
  }

  async getAllUsersPaginated(queryDto: UserSearchPaginationDto): Promise<{
    data: UserResponseDto[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  }> {
    const page = queryDto.page || PaginationConfig.DEFAULT_PAGE;
    const limit = queryDto.limit || PaginationConfig.DEFAULT_LIMIT;

    this.logger.enter("getAllUsersPaginated");
    this.logger.debug(
      `Fetching paginated users with params: ${JSON.stringify({
        page,
        limit,
        sortBy: queryDto.sortBy || PaginationConfig.DEFAULT_SORT_BY,
        sortOrder: queryDto.sortOrder || PaginationConfig.DEFAULT_SORT_ORDER,
        searchParam: queryDto.searchParam || "none",
        type: queryDto.type || "none",
        status: queryDto.status || "none",
        createdFrom: queryDto.createdFrom || "none",
        createdTo: queryDto.createdTo || "none",
      })}`,
    );

    try {
      this.logger.debug("Calling repository findAndCountPaginated method");
      const [users, total] =
        await this.userRepository.findAndCountPaginated(queryDto);

      this.logger.debug(
        `Repository returned ${users.length} users out of ${total} total`,
      );

      const totalPages = Math.ceil(total / limit);
      const hasNext = page < totalPages;
      const hasPrev = page > 1;

      this.logger.debug(
        `Calculated pagination metadata: ${JSON.stringify({
          totalPages,
          hasNext,
          hasPrev,
          currentPage: page,
        })}`,
      );

      this.logger.debug("Mapping users to response DTOs");
      const result = mapPaginatedUsersToResponseDto({
        data: users,
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
      });

      this.logger.debug(
        `Returning ${result.data.length} users for page ${page}`,
      );
      this.logger.exit("getAllUsersPaginated");
      return result;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting paginated users: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAllUsersPaginated");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllUsersPaginated",
        this.constructor.name,
      );
    }
  }

  async getUserById(id: string): Promise<User | null> {
    this.logger.enter("getUserById");
    try {
      const user = await this.userRepository.findById(id);
      this.logger.exit("getUserById");
      return user;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting user by id: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getUserById");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getUserById",
        this.constructor.name,
      );
    }
  }

  async updateUser(id: string, data: Partial<User>): Promise<User | null> {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    this.logger.enter("updateUser");
    try {
      const user = await this.userRepository.updateUser(id, data);
      this.logger.exit("updateUser");
      return user;
    } catch (error: unknown) {
      this.logger.error(
        `Error updating user: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("updateUser");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateUser",
        this.constructor.name,
      );
    }
  }

  async deleteUser(id: string): Promise<void> {
    this.logger.enter("deleteUser");
    try {
      // throw error;
      await this.userRepository.deleteUser(id);
      this.logger.exit("deleteUser");
    } catch (error: unknown) {
      this.logger.error(
        `Error deleting user: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("deleteUser");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "deleteUser",
        this.constructor.name,
      );
    }
  }

  async login(
    usernameOrEmail: string,
    password: string,
    ipAddress?: string,
  ): Promise<{ accessToken: string; user: UserResponseDto } | null> {
    const user = await this.userRepository.findByEmail(usernameOrEmail);
    if (!user) {
      throw new AppException(
        ErrorCodes.USER_NOT_FOUND,
        new CustomExceptionSource(this.constructor.name, "login"),
      );
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new AppException(
        ErrorCodes.INVALID_CREDENTIALS,
        new CustomExceptionSource(this.constructor.name, "login"),
      );
    }
    if (user.status !== UserStatus.ACTIVE) {
      throw new AppException(
        ErrorCodes.ACCOUNT_DEACTIVATED,
        new CustomExceptionSource(this.constructor.name, "login"),
      );
    }

    if (user.isDeleted) {
      throw new AppException(
        ErrorCodes.USER_DELETED,
        new CustomExceptionSource(this.constructor.name, "login"),
      );
    }

    // Track login if IP address is provided and get updated user data
    let updatedUser = user;
    if (ipAddress) {
      updatedUser = await this.userRepository.trackUserLogin(
        user.id,
        ipAddress,
      );
      if (!updatedUser) {
        throw new AppException(
          ErrorCodes.INTERNAL_SERVER_ERROR,
          new CustomExceptionSource(this.constructor.name, "login"),
        );
      }
    }

    // Generate JWT token
    const payload = {
      sub: updatedUser.id,
      email: updatedUser.email,
      type: updatedUser.type,
      firstName: updatedUser.firstName,
      lastName: updatedUser.lastName,
    };
    const accessToken = JwtAuthUtil.generateToken(payload);

    // Map the updated user to response DTO with all fields
    const userResponseDto = mapUserToResponseDto(updatedUser);
    return {
      accessToken,
      user: userResponseDto as UserResponseDto,
    };
  }

  async logout(userId: string): Promise<{ success: boolean; message: string }> {
    this.logger.enter("logout");

    try {
      // Check if user exists
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new AppException(
          ErrorCodes.USER_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "logout"),
        );
      }

      // Clear login tracking information
      await this.userRepository.clearLoginTracking(userId, user);
      this.logger.log(`User ${userId} logged out from devices.`);

      this.logger.exit("logout");
      return {
        success: true,
        message: "Successfully logged out from devices",
      };
    } catch (error: unknown) {
      this.logger.error(
        `Error during logout: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("logout");

      // If it's an AppException, re-throw it
      if (error instanceof AppException) {
        throw error;
      }

      // For other errors, throw a generic logout error
      throw new AppException(
        ErrorCodes.INTERNAL_SERVER_ERROR,
        new CustomExceptionSource(this.constructor.name, "logout"),
      );
    }
  }

  async resetPassword(
    userId: string,
    oldPassword: string,
    newPassword: string,
  ): Promise<{ success: boolean; message: string }> {
    this.logger.enter("resetPassword");

    try {
      // Find user by ID
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new AppException(
          ErrorCodes.USER_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "resetPassword"),
        );
      }

      // Verify old password
      const isOldPasswordValid = await bcrypt.compare(
        oldPassword,
        user.password,
      );
      if (!isOldPasswordValid) {
        throw new AppException(
          ErrorCodes.INVALID_OLD_PASSWORD,
          new CustomExceptionSource(this.constructor.name, "resetPassword"),
        );
      }

      if (oldPassword === newPassword) {
        throw new AppException(
          ErrorCodes.NEW_PASSWORD_SAME_AS_OLD_PASSWORD,
          new CustomExceptionSource(this.constructor.name, "resetPassword"),
        );
      }

      // Hash new password
      const hashedNewPassword = await bcrypt.hash(newPassword, 10);

      // Update user password
      await this.userRepository.updateUser(userId, {
        password: hashedNewPassword,
      });

      // Send notification emails to user and admin (include password in all cases)
      await this.sendPasswordChangeNotifications(
        user,
        "user-initiated",
        undefined,
        newPassword, // Include the plain password in email
      );

      this.logger.exit("resetPassword");
      return {
        success: true,
        message: PASSWORD_RESET_SUCCESSFULLY,
      };
    } catch (error: unknown) {
      this.logger.error(
        `Error resetting password: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("resetPassword");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "resetPassword",
        this.constructor.name,
      );
    }
  }

  async adminResetPassword(
    targetUserId: string,
    newPassword: string,
    adminUser: JwtUser,
  ): Promise<{ success: boolean; message: string }> {
    this.logger.enter("adminResetPassword");

    try {
      // Verify admin permissions
      if (adminUser.type !== UserType.ADMIN) {
        throw new AppException(
          ErrorCodes.INSUFFICIENT_PERMISSIONS,
          new CustomExceptionSource(
            this.constructor.name,
            "adminResetPassword",
          ),
        );
      }

      // Find target user by ID
      const targetUser = await this.userRepository.findById(targetUserId);
      if (!targetUser) {
        throw new AppException(
          ErrorCodes.USER_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "adminResetPassword",
          ),
        );
      }

      // Hash new password
      const hashedNewPassword = await bcrypt.hash(newPassword, 10);

      // Update user password with admin as updater
      await this.userRepository.updateUser(targetUserId, {
        password: hashedNewPassword,
        updatedBy: adminUser.sub,
      });

      // Send notification emails to user and all admins (include password for admin-reset)
      await this.sendPasswordChangeNotifications(
        targetUser,
        "admin-reset",
        adminUser.email,
        newPassword, // Include the plain password in email
      );

      this.logger.exit("adminResetPassword");
      return {
        success: true,
        message: PASSWORD_RESET_SUCCESSFULLY,
      };
    } catch (error: unknown) {
      this.logger.error(
        `Error in admin reset password: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("adminResetPassword");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "adminResetPassword",
        this.constructor.name,
      );
    }
  }

  async forgotPassword(
    email: string,
  ): Promise<{ success: boolean; message: string }> {
    this.logger.enter("forgotPassword");

    try {
      // Find user by email
      const user = await this.userRepository.findByEmail(email);
      // Don't reveal if user exists or not for security
      if (!user || user.status !== UserStatus.ACTIVE || user.isDeleted) {
        this.logger.warn(
          `Password reset attempted for non-existent, inactive, or deleted user.`,
        );
        this.logger.exit("forgotPassword");
        return {
          success: true,
          message: PASSWORD_RESET_EMAIL_SENT,
        };
      }

      // Generate reset token
      const resetToken = crypto.randomBytes(32).toString("hex");
      const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour from now

      // Update user with reset token
      await this.userRepository.updateResetToken(
        user.id,
        resetToken,
        resetTokenExpiry,
      );

      // Generate reset link using configuration
      const frontendUrl = AppConfig.get("FRONTEND_URL");
      const resetLink = `${frontendUrl}/reset-password?token=${resetToken}`;

      // Send password reset email
      try {
        await this.emailService.sendPasswordResetEmail({
          firstName: user.firstName,
          email: user.email,
          resetLink,
          expiryTime: "1 hour",
        });
        this.logger.debug(`Password reset email sent to ${user.email}`);
      } catch (emailError: unknown) {
        this.logger.error(
          `Failed to send password reset email: ${(emailError as Error).message}`,
          emailError,
        );
        // Clear the reset token if email fails
        await this.userRepository.clearResetToken(user.id);
        throw new AppException(
          ErrorCodes.PASSWORD_RESET_EMAIL_FAILED,
          new CustomExceptionSource(this.constructor.name, "forgotPassword"),
        );
      }

      this.logger.exit("forgotPassword");
      return {
        success: true,
        message: PASSWORD_RESET_EMAIL_SENT,
      };
    } catch (error: unknown) {
      this.logger.error(
        `Error in forgot password: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("forgotPassword");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "forgotPassword",
        this.constructor.name,
      );
    }
  }

  async updatePassword(
    resetToken: string,
    newPassword: string,
  ): Promise<{ success: boolean; message: string }> {
    this.logger.enter("updatePassword");

    try {
      // Find user by reset token
      const user = await this.userRepository.findByResetToken(resetToken);
      if (!user) {
        throw new AppException(
          ErrorCodes.INVALID_RESET_TOKEN,
          new CustomExceptionSource(this.constructor.name, "updatePassword"),
        );
      }

      // Check if token is expired
      if (user.resetTokenExpiry && user.resetTokenExpiry < new Date()) {
        // Clear expired token
        await this.userRepository.clearResetToken(user.id);
        throw new AppException(
          ErrorCodes.RESET_TOKEN_EXPIRED,
          new CustomExceptionSource(this.constructor.name, "updatePassword"),
        );
      }

      // Check if user is active
      if (user.status !== UserStatus.ACTIVE) {
        throw new AppException(
          ErrorCodes.ACCOUNT_DEACTIVATED,
          new CustomExceptionSource(this.constructor.name, "updatePassword"),
        );
      }

      // Hash new password
      const hashedNewPassword = await bcrypt.hash(newPassword, 10);

      // Update user password and clear reset token
      await this.userRepository.updateUser(user.id, {
        password: hashedNewPassword,
      });
      await this.userRepository.clearResetToken(user.id);

      // Send notification emails to user and all admins (include password for forgot-password)
      await this.sendPasswordChangeNotifications(
        user,
        "forgot-password",
        undefined,
        newPassword, // Include the plain password in email
      );

      this.logger.exit("updatePassword");
      return {
        success: true,
        message: PASSWORD_UPDATED_SUCCESSFULLY,
      };
    } catch (error: unknown) {
      this.logger.error(
        `Error updating password: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("updatePassword");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "updatePassword",
        this.constructor.name,
      );
    }
  }

  async updateUserStatus(
    userId: string,
    isActive: boolean,
  ): Promise<{ success: boolean; message: string; user: User | null }> {
    this.logger.enter("updateUserStatus");

    try {
      // Find user by ID
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new AppException(
          ErrorCodes.USER_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "updateUserStatus"),
        );
      }

      // Update user status
      const newStatus = isActive ? UserStatus.ACTIVE : UserStatus.INACTIVE;
      const updatedUser = await this.userRepository.updateUserStatusNew(
        userId,
        newStatus,
      );

      this.logger.exit("updateUserStatus");
      return {
        success: true,
        message: isActive
          ? USER_ACTIVATED_SUCCESSFULLY
          : USER_DEACTIVATED_SUCCESSFULLY,
        user: updatedUser,
      };
    } catch (error: unknown) {
      this.logger.error(
        `Error updating user status: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("updateUserStatus");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateUserStatus",
        this.constructor.name,
      );
    }
  }

  async updateUserStatusNew(
    userId: string,
    status: UserStatus,
    updatedBy?: string,
  ): Promise<{ success: boolean; message: string; user: User | null }> {
    this.logger.enter("updateUserStatusNew");

    try {
      // Find user by ID
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new AppException(
          ErrorCodes.USER_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "updateUserStatusNew",
          ),
        );
      }

      // Update user status
      const updatedUser = await this.userRepository.updateUserStatusNew(
        userId,
        status,
        updatedBy,
      );

      this.logger.exit("updateUserStatusNew");
      return {
        success: true,
        message: `User status updated to ${status} successfully`,
        user: updatedUser,
      };
    } catch (error: unknown) {
      this.logger.error(
        `Error updating user status: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("updateUserStatusNew");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateUserStatusNew",
        this.constructor.name,
      );
    }
  }

  async softDeleteUser(
    userId: string,
    deletedBy?: string,
  ): Promise<{ success: boolean; message: string }> {
    this.logger.enter("softDeleteUser");

    try {
      // Find user by ID
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new AppException(
          ErrorCodes.USER_NOT_FOUND,
          new CustomExceptionSource(this.constructor.name, "softDeleteUser"),
        );
      }

      // Soft delete user
      await this.userRepository.softDeleteUser(userId, deletedBy);

      this.logger.exit("softDeleteUser");
      return {
        success: true,
        message: "User deleted successfully",
      };
    } catch (error: unknown) {
      this.logger.error(
        `Error soft deleting user: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("softDeleteUser");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "softDeleteUser",
        this.constructor.name,
      );
    }
  }

  async getActiveUsers(): Promise<User[]> {
    this.logger.enter("getActiveUsers");
    try {
      const users = await this.userRepository.findActiveUsers();
      this.logger.exit("getActiveUsers");
      return users;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting active users: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getActiveUsers");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getActiveUsers",
        this.constructor.name,
      );
    }
  }

  async getUsersByType(type: UserType): Promise<User[]> {
    this.logger.enter("getUsersByType");
    try {
      const users = await this.userRepository.findByType(type);
      this.logger.exit("getUsersByType");
      return users;
    } catch (error: unknown) {
      this.logger.error(
        `Error getting users by type: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getUsersByType");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getUsersByType",
        this.constructor.name,
      );
    }
  }

  // Example method showing how to access user details passed from controller
  async updateUserProfile(
    userId: string,
    updateData: Partial<User>,
    currentUser: JwtUser, // User details from JWT token
  ): Promise<User | null> {
    this.logger.enter("updateUserProfile");

    try {
      // You can access current user details here
      this.logger.debug(
        `Updating profile for user ${userId} by ${currentUser.email}`,
      );

      // Add audit information
      updateData.updatedBy = currentUser.sub; // User ID from JWT

      const updatedUser = await this.userRepository.updateUser(
        userId,
        updateData,
      );

      this.logger.exit("updateUserProfile");
      return updatedUser;
    } catch (error: unknown) {
      this.logger.error(
        `Error updating user profile: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("updateUserProfile");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateUserProfile",
        this.constructor.name,
      );
    }
  }

  async createUserWithDetails(
    data: CreateUserWithDetailsDto,
    currentUser: JwtUser,
  ): Promise<{ user: User; userDetails?: UserDetails }> {
    this.logger.enter("createUserWithDetails");

    try {
      // Extract user data
      const userData: Partial<User> = {
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        type: data.type,
        createdBy: currentUser.sub,
      };

      // Create the user first
      const newUser = await this.createUser(userData);
      delete newUser.password;
      // Assign role to user
      const roleName = String(newUser.type);
      const role: RoleResponseDto =
        await this.permissionService.getRoleByName(roleName);
      if (!role) {
        this.logger.error(`Role not found for type: ${roleName}`);
        throw new AppException(
          ErrorCodes.ROLE_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "createUserWithDetails",
          ),
        );
      }
      await this.permissionService.assignRoleToUser({
        userId: newUser.id,
        roleId: role.id,
      });

      let userDetails = null as UserDetails | null;

      // Check if any user details fields are provided
      const hasUserDetails = Object.keys(data).some(
        (key) =>
          ![
            "email",
            "password",
            "firstName",
            "lastName",
            "type",
            "createdBy",
          ].includes(key) &&
          data[key as keyof CreateUserWithDetailsDto] !== undefined,
      );

      if (hasUserDetails) {
        // Extract user details data
        const userDetailsData = {
          userId: newUser.id,
          gender: data.gender,
          dateOfBirth: data.dateOfBirth,
          secondaryEmail: data.secondaryEmail,
          mobilePhone: data.mobilePhone,
          homePhone: data.homePhone,
          workPhone: data.workPhone,
          street: data.street,
          city: data.city,
          state: data.state,
          zip: data.zip,
          highSchool: data.highSchool,
          undergradUniversity: data.undergradUniversity,
          major: data.major,
          minor: data.minor,
          school: data.school,
          grade: data.grade,
          hourlyRate: data.hourlyRate,
          notes: data.notes,
          createdBy: currentUser.sub,
        };

        // Remove undefined values
        const cleanedUserDetailsData = Object.fromEntries(
          Object.entries(userDetailsData).filter(
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            ([_, value]) => value !== undefined,
          ),
        );

        // Create user details if any data is provided
        if (Object.keys(cleanedUserDetailsData).length > 1) {
          userDetails = await this.userDetailsService.createUserDetails(
            cleanedUserDetailsData as unknown as CreateUserDetailsDto,
          );
        }
      }

      this.logger.exit("createUserWithDetails");
      return { user: newUser, userDetails };
    } catch (error: unknown) {
      this.logger.error(
        `Error creating user with details: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("createUserWithDetails");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "createUserWithDetails",
        this.constructor.name,
      );
    }
  }

  /**
   * Extracts user-specific fields from the update DTO
   */
  private extractUserData(
    data: UpdateUserWithDetailsDto,
    currentUser: JwtUser,
  ): Partial<User> {
    const userData: Partial<User> = {
      updatedBy: currentUser.sub,
    };

    if (data.email !== undefined) userData.email = data.email;
    if (data.firstName !== undefined) userData.firstName = data.firstName;
    if (data.lastName !== undefined) userData.lastName = data.lastName;
    if (data.type !== undefined) userData.type = data.type;

    return userData;
  }

  /**
   * Extracts user details fields from the update DTO
   */
  private extractUserDetailsData(
    data: UpdateUserWithDetailsDto,
    userId: string,
  ): Partial<CreateUserDetailsDto> {
    const userDetailsData: Partial<CreateUserDetailsDto> = {
      userId: userId,
    };

    // Field mapping to reduce cognitive complexity
    const userDetailsFields: Array<keyof UpdateUserWithDetailsDto> = [
      "gender",
      "dateOfBirth",
      "secondaryEmail",
      "mobilePhone",
      "homePhone",
      "workPhone",
      "street",
      "city",
      "state",
      "zip",
      "highSchool",
      "undergradUniversity",
      "major",
      "minor",
      "school",
      "grade",
      "hourlyRate",
      "notes",
    ];

    for (const field of userDetailsFields) {
      if (data[field] !== undefined) {
        userDetailsData[field as keyof CreateUserDetailsDto] = data[
          field
        ] as never;
      }
    }

    return userDetailsData;
  }

  /**
   * Checks if the DTO contains any user details fields
   */
  private hasUserDetailsFields(data: UpdateUserWithDetailsDto): boolean {
    const userOnlyFields = new Set([
      "email",
      "password",
      "firstName",
      "lastName",
      "type",
      "status",
    ]);

    return Object.keys(data as Record<string, string>).some(
      (key) =>
        !userOnlyFields.has(key) &&
        (data as Record<string, string>)[key] !== undefined,
    );
  }

  /**
   * Handles user type change and role reassignment
   * @param manager - Optional EntityManager for transaction support
   */
  private async handleUserTypeChange(
    userId: string,
    newType: UserType,
    existingType: UserType,
    manager?: EntityManager,
  ): Promise<void> {
    this.logger.debug(
      `User type changed from ${existingType} to ${newType}. Updating user roles.`,
    );

    // If manager is provided, use it for transactional operations
    if (manager) {
      // Find the role by name using the transaction manager
      const newRole = await manager.findOne(Role, {
        where: { name: newType, isDeleted: false },
      });
      if (!newRole) {
        this.logger.error(`Role not found for type: ${newType}`);
        throw new AppException(
          ErrorCodes.ROLE_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "updateUserWithDetails",
          ),
        );
      }

      // Remove all existing roles from user within transaction
      const deleteResult = await manager.delete(UserRole, { userId });
      this.logger.debug(
        `Removed ${deleteResult.affected || 0} existing roles from user ${userId}`,
      );

      // Assign new role within transaction
      this.logger.debug(`Assigning new role ${newRole.name} to user ${userId}`);
      const userRole = manager.create(UserRole, {
        userId: userId,
        roleId: newRole.id,
      });
      await manager.save(UserRole, userRole);
    } else {
      // Fallback to service methods if no manager provided
      const newRole = await this.permissionService.getRoleByName(newType);
      if (!newRole) {
        this.logger.error(`Role not found for type: ${newType}`);
        throw new AppException(
          ErrorCodes.ROLE_NOT_FOUND,
          new CustomExceptionSource(
            this.constructor.name,
            "updateUserWithDetails",
          ),
        );
      }

      const removedCount: number =
        await this.permissionService.removeAllRolesFromUser(userId);
      this.logger.debug(
        `Removed ${removedCount} existing roles from user ${userId}`,
      );

      this.logger.debug(`Assigning new role ${newRole.name} to user ${userId}`);
      await this.permissionService.assignRoleToUser({
        userId: userId,
        roleId: newRole.id,
      });
    }
  }

  /**
   * Handles creation or update of user details
   * @param manager - Optional EntityManager for transaction support
   */
  private async handleUserDetailsUpdate(
    userId: string,
    data: UpdateUserWithDetailsDto,
    manager?: EntityManager,
  ): Promise<UserDetails | null> {
    const userDetailsData = this.extractUserDetailsData(data, userId);

    // Remove undefined values and userId (not needed for update)
    const cleanedUserDetailsData = Object.fromEntries(
      Object.entries(userDetailsData).filter(
        ([key, value]) => value !== undefined && key !== "userId",
      ),
    );

    if (Object.keys(cleanedUserDetailsData).length === 0) {
      return null;
    }

    // If manager is provided, use it for transactional operations
    if (manager) {
      // Find existing user details using transaction manager
      const existingUserDetails = await manager.findOne(UserDetails, {
        where: { userId },
      });

      if (existingUserDetails) {
        // Update existing user details within transaction
        await manager.update(
          UserDetails,
          existingUserDetails.id,
          cleanedUserDetailsData,
        );
        return await manager.findOne(UserDetails, {
          where: { id: existingUserDetails.id },
        });
      } else {
        // Create new user details within transaction
        const newUserDetails = manager.create(
          UserDetails,
          userDetailsData as CreateUserDetailsDto,
        );
        return await manager.save(UserDetails, newUserDetails);
      }
    } else {
      // Fallback to service methods if no manager provided
      const existingUserDetails =
        await this.userDetailsService.getUserDetailsByUserId(userId);

      if (existingUserDetails) {
        return await this.userDetailsService.updateUserDetails(
          existingUserDetails.id,
          cleanedUserDetailsData,
        );
      } else {
        const createData = {
          ...cleanedUserDetailsData,
          userId: userId,
        } as CreateUserDetailsDto;
        return await this.userDetailsService.createUserDetails(createData);
      }
    }
  }

  /**
   * Validates that the email is unique (not already taken by another user)
   */
  private async validateEmailUniqueness(
    email: string,
    currentUserId: string,
  ): Promise<void> {
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser && existingUser.id !== currentUserId) {
      throw new AppException(
        ErrorCodes.DUPLICATE_ENTRY_EMAIL,
        new CustomExceptionSource(
          this.constructor.name,
          "validateEmailUniqueness",
        ),
      );
    }
  }

  async updateUserWithDetails(
    userId: string,
    data: UpdateUserWithDetailsDto,
    currentUser: JwtUser,
  ): Promise<{ user: User | null; userDetails?: UserDetails | null }> {
    this.logger.enter("updateUserWithDetails");

    // Validate email uniqueness if email is being updated
    if (data.email) {
      await this.validateEmailUniqueness(data.email, userId);
    }

    // Create a query runner for transaction management
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const existingUser = await this.validateUserExists(
        userId,
        queryRunner.manager,
      );
      const updatedUser = await this.updateUserInTransaction(
        userId,
        data,
        currentUser,
        existingUser,
        queryRunner.manager,
      );
      await this.handleTypeChangeIfNeeded(
        userId,
        data,
        existingUser,
        queryRunner.manager,
      );
      const updatedUserDetails = await this.updateUserDetailsIfNeeded(
        userId,
        data,
        queryRunner.manager,
      );

      // Commit transaction if all operations succeed
      await queryRunner.commitTransaction();

      this.logger.exit("updateUserWithDetails");
      return { user: updatedUser, userDetails: updatedUserDetails };
    } catch (error: unknown) {
      // Rollback transaction on error
      await queryRunner.rollbackTransaction();
      this.logger.error(
        `Error updating user with details: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("updateUserWithDetails");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "updateUserWithDetails",
        this.constructor.name,
      );
    } finally {
      // Release the query runner
      await queryRunner.release();
    }
  }

  /**
   * Validates that the user exists
   */
  private async validateUserExists(
    userId: string,
    manager: EntityManager,
  ): Promise<User> {
    const existingUser = await manager.findOne(User, {
      where: { id: userId },
    });
    if (!existingUser) {
      throw new AppException(
        ErrorCodes.USER_NOT_FOUND,
        new CustomExceptionSource(
          this.constructor.name,
          "updateUserWithDetails",
        ),
      );
    }
    return existingUser;
  }

  /**
   * Updates user data within a transaction
   */
  private async updateUserInTransaction(
    userId: string,
    data: UpdateUserWithDetailsDto,
    currentUser: JwtUser,
    existingUser: User,
    manager: EntityManager,
  ): Promise<User> {
    const userData = this.extractUserData(data, currentUser);
    const hasUserDataToUpdate = Object.keys(userData).length > 1;

    if (!hasUserDataToUpdate) {
      return existingUser;
    }

    await manager.update(User, userId, userData);
    return await manager.findOne(User, {
      where: { id: userId },
    });
  }

  /**
   * Handles user type change if needed
   */
  private async handleTypeChangeIfNeeded(
    userId: string,
    data: UpdateUserWithDetailsDto,
    existingUser: User,
    manager: EntityManager,
  ): Promise<void> {
    const typeChanged =
      data.type !== undefined && data.type !== existingUser.type;

    if (!typeChanged) {
      return;
    }

    await this.handleUserTypeChange(
      userId,
      data.type,
      existingUser.type,
      manager,
    );
  }

  /**
   * Updates user details if needed
   */
  private async updateUserDetailsIfNeeded(
    userId: string,
    data: UpdateUserWithDetailsDto,
    manager: EntityManager,
  ): Promise<UserDetails | null> {
    if (!this.hasUserDetailsFields(data)) {
      return null;
    }

    return await this.handleUserDetailsUpdate(userId, data, manager);
  }

  async getAllTutorsPaginated(
    page: number = PaginationConfig.DEFAULT_PAGE,
    limit: number = PaginationConfig.DEFAULT_LIMIT,
    sortBy: string = PaginationConfig.DEFAULT_SORT_BY,
    sortOrder: "ASC" | "DESC" = PaginationConfig.DEFAULT_SORT_ORDER,
    searchParam?: string,
    status?: UserStatus,
  ): Promise<{
    data: Array<
      UserResponseDto & {
        userDetails?: {
          id?: string | null;
          gender?: string | null;
          dateOfBirth?: string | null;
          secondaryEmail?: string | null;
          mobilePhone?: string | null;
          homePhone?: string | null;
          workPhone?: string | null;
          street?: string | null;
          city?: string | null;
          state?: string | null;
          zip?: string | null;
          highSchool?: string | null;
          undergradUniversity?: string | null;
          major?: string | null;
          minor?: string | null;
          school?: string | null;
          grade?: string | null;
          hourlyRate?: number | null;
          notes?: string | null;
        } | null;
      }
    >;
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  }> {
    this.logger.enter("getAllTutorsPaginated");
    this.logger.debug(
      `Fetching paginated tutors with params: ${JSON.stringify({
        page,
        limit,
        sortBy,
        sortOrder,
        searchParam: searchParam || "none",
        status: status || "none",
      })}`,
    );

    try {
      this.logger.debug(
        "Calling repository findTutorsWithDetailsPaginated method",
      );

      const [tutors, total] =
        await this.userRepository.findTutorsWithDetailsPaginated(
          page,
          limit,
          sortBy,
          sortOrder,
          searchParam,
          status,
        );

      this.logger.debug(
        `Repository returned ${tutors.length} tutors out of ${total} total`,
      );

      const totalPages = Math.ceil(total / limit);
      const hasNext = page < totalPages;
      const hasPrev = page > 1;

      this.logger.debug(
        `Calculated pagination metadata: ${JSON.stringify({
          totalPages,
          hasNext,
          hasPrev,
          currentPage: page,
        })}`,
      );

      // Map tutors with user details to response DTOs
      const mappedTutors = tutors.map(
        (tutor: User & { userDetails?: UserDetails }) => {
          const userDetails = tutor.userDetails;

          return {
            ...mapUserToResponseDto(tutor),
            // Add user details as nested object
            userDetails: userDetails
              ? {
                  id: userDetails.id || null,
                  gender: userDetails.gender || null,
                  dateOfBirth: userDetails.dateOfBirth
                    ? userDetails.dateOfBirth.toString()
                    : null,
                  secondaryEmail: userDetails.secondaryEmail || null,
                  mobilePhone: userDetails.mobilePhone || null,
                  homePhone: userDetails.homePhone || null,
                  workPhone: userDetails.workPhone || null,
                  street: userDetails.street || null,
                  city: userDetails.city || null,
                  state: userDetails.state || null,
                  zip: userDetails.zip || null,
                  highSchool: userDetails.highSchool || null,
                  undergradUniversity: userDetails.undergradUniversity || null,
                  major: userDetails.major || null,
                  minor: userDetails.minor || null,
                  school: userDetails.school || null,
                  grade: userDetails.grade || null,
                  hourlyRate: userDetails.hourlyRate || null,
                  notes: userDetails.notes || null,
                }
              : null,
          };
        },
      );

      this.logger.debug(
        `Returning ${mappedTutors.length} tutors for page ${page}`,
      );
      this.logger.exit("getAllTutorsPaginated");

      return {
        data: mappedTutors,
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
      };
    } catch (error: unknown) {
      this.logger.error(
        `Error getting paginated tutors: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("getAllTutorsPaginated");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "getAllTutorsPaginated",
        this.constructor.name,
      );
    }
  }

  /**
   * Global search across students, parents, tutors, and optionally assignments
   * @param searchQuery - Search term to search across firstName, lastName, email, title, description
   * @param userId - Current user ID to check permissions
   * @returns Object containing arrays of students, parents, tutors, and optionally assignments
   */
  async globalSearch(
    searchQuery?: string,
    userId?: string,
  ): Promise<{
    students: StudentSearchResultDto[];
    parents: ParentSearchResultDto[];
    tutors: TutorSearchResultDto[];
    assignments?: AssignmentSearchResultDto[];
    studentCount: number;
    parentCount: number;
    tutorCount: number;
    assignmentCount?: number;
  }> {
    this.logger.enter("globalSearch");
    this.logger.debug(`Global search with query: ${searchQuery || "none"}`);
    this.logger.debug(`User ID: ${userId || "none"}`);

    try {
      // If no search query provided, return empty results
      if (!searchQuery || searchQuery.trim() === "") {
        return this.buildEmptySearchResponse();
      }

      const trimmedQuery = searchQuery.trim();
      const isTutor = await this.checkIfUserIsTutor(userId);

      // Build and execute searches based on user role
      const results = await this.executeSearchQueries(
        trimmedQuery,
        isTutor,
        userId,
      );

      // Parse and map results
      const { students, parents, tutors, assignments } =
        this.parseSearchResults(results, isTutor);

      const studentResults = this.mapStudentResults(students);
      const parentResults = this.mapParentResults(parents);
      const tutorResults = this.mapTutorResults(tutors);
      let assignmentResults = this.mapAssignmentResults(assignments);

      // Generate titles for assignments if needed
      assignmentResults = await this.generateAssignmentTitlesIfNeeded(
        isTutor,
        assignmentResults,
      );

      // Build and return response
      const response = this.buildSearchResponse(
        studentResults,
        parentResults,
        tutorResults,
        assignmentResults,
      );

      this.logger.exit("globalSearch");
      return response;
    } catch (error: unknown) {
      this.logger.error(
        `Error in global search: ${(error as Error).message}`,
        error,
      );
      this.logger.exit("globalSearch");
      this.databaseErrorHandler.handleDatabaseError(
        error,
        "globalSearch",
        this.constructor.name,
      );
    }
  }

  private buildEmptySearchResponse() {
    return {
      students: [],
      parents: [],
      tutors: [],
      assignments: [],
      studentCount: 0,
      parentCount: 0,
      tutorCount: 0,
      assignmentCount: 0,
    };
  }

  private async checkIfUserIsTutor(userId?: string): Promise<boolean> {
    if (!userId) {
      return false;
    }

    const isTutor = await this.permissionService.userHasRole(userId, "Tutor");
    this.logger.debug(`User is Tutor: ${isTutor}`);
    return isTutor;
  }

  private async executeSearchQueries(
    trimmedQuery: string,
    isTutor: boolean,
    userId?: string,
  ): Promise<Array<Assignment[] | Student[] | Parent[] | User[]>> {
    if (isTutor) {
      const searchParams = this.buildSearchParameters(trimmedQuery);
      const searchPromises = [
        this.dataSource
          .getRepository(Assignment)
          .createQueryBuilder("assignment")
          .leftJoin("assignment.students", "assignmentStudent")
          .leftJoin("assignmentStudent.student", "student")
          .leftJoin("student.studentParents", "studentParent")
          .leftJoin("studentParent.parent", "parent")
          .where("assignment.isDeleted = :isDeleted", { isDeleted: false })
          .andWhere("assignment.tutorId = :userId", { userId })
          .andWhere(
            `(
              ${this.buildSearchConditions("student", trimmedQuery)}
              OR ${this.buildSearchConditions("parent", trimmedQuery)}
            )`,
          )
          .setParameters(searchParams)
          .distinct(true)
          .getMany(),
      ];
      return await Promise.all(searchPromises);
    }

    const searchPromises = [
      this.dataSource
        .getRepository(Student)
        .createQueryBuilder("student")
        .where("student.isDeleted = :isDeleted", { isDeleted: false })
        .andWhere(this.buildSearchConditions("student", trimmedQuery))
        .setParameters(this.buildSearchParameters(trimmedQuery))
        .getMany(),
      this.dataSource
        .getRepository(Parent)
        .createQueryBuilder("parent")
        .where("parent.isDeleted = :isDeleted", { isDeleted: false })
        .andWhere(this.buildSearchConditions("parent", trimmedQuery))
        .setParameters(this.buildSearchParameters(trimmedQuery))
        .getMany(),
      this.userRepository.globalSearch(trimmedQuery),
    ];

    return await Promise.all(searchPromises);
  }

  private parseSearchResults(
    results: Array<Assignment[] | Student[] | Parent[] | User[]>,
    isTutor: boolean,
  ): {
    students: Student[];
    parents: Parent[];
    tutors: User[];
    assignments: Assignment[];
  } {
    let students: Student[] = [];
    let parents: Parent[] = [];
    let tutors: User[] = [];
    let assignments: Assignment[] = [];

    if (isTutor) {
      [assignments] = results as [Assignment[]];
    } else {
      [students, parents, tutors] = results as [Student[], Parent[], User[]];
    }

    return { students, parents, tutors, assignments };
  }

  private mapStudentResults(students: Student[]): StudentSearchResultDto[] {
    return students?.length > 0
      ? students.map(
          (student: Student): StudentSearchResultDto => ({
            id: student.id,
            firstName: student.firstName,
            lastName: student.lastName,
            email: student.email,
            school: student.school,
            grade: student.grade,
            status: student.status,
            mobilePhone: student.mobilePhone,
            homePhone: student.homePhone,
          }),
        )
      : [];
  }

  private mapParentResults(parents: Parent[]): ParentSearchResultDto[] {
    return parents?.length > 0
      ? parents.map(
          (parent: Parent): ParentSearchResultDto => ({
            id: parent.id,
            firstName: parent.firstName,
            lastName: parent.lastName,
            email: parent.email,
            mobilePhone: parent.mobilePhone,
            homePhone: parent.homePhone,
            workPhone: parent.workPhone,
          }),
        )
      : [];
  }

  private mapTutorResults(tutors: User[]): TutorSearchResultDto[] {
    return tutors?.length > 0
      ? tutors.map(
          (tutor: User): TutorSearchResultDto => ({
            id: tutor.id,
            firstName: tutor.firstName,
            lastName: tutor.lastName,
            email: tutor.email,
            type: tutor.type,
            status: tutor.status,
          }),
        )
      : [];
  }

  private mapAssignmentResults(
    assignments: Assignment[],
  ): AssignmentSearchResultDto[] {
    return assignments?.length > 0
      ? assignments.map(
          (assignment: Assignment): AssignmentSearchResultDto => ({
            id: assignment.id,
            pId: assignment.pId,
            title: assignment.title || "Untitled Assignment",
            description: assignment.description,
            tutorId: assignment.tutorId,
            status: assignment.status,
            clientRate: assignment.clientRate,
            tutorRate: assignment.tutorRate,
          }),
        )
      : [];
  }

  private async generateAssignmentTitlesIfNeeded(
    isTutor: boolean,
    assignmentResults: AssignmentSearchResultDto[],
  ): Promise<AssignmentSearchResultDto[]> {
    if (!isTutor || assignmentResults.length === 0) {
      return assignmentResults;
    }

    const assignmentIds = assignmentResults.map((a) => a.id);
    const generatedTitles =
      await this.assignmentService.generateAssignmentTitles(assignmentIds);

    // Update assignment results with generated titles
    assignmentResults.forEach((assignmentResult) => {
      const hasGeneratedTitle = generatedTitles[assignmentResult.id];
      const needsTitle =
        !assignmentResult.title ||
        assignmentResult.title === "Untitled Assignment";

      if (hasGeneratedTitle && needsTitle) {
        assignmentResult.title = generatedTitles[assignmentResult.id];
      }
    });

    this.logger.debug(
      `Generated titles for ${Object.keys(generatedTitles).length} assignments`,
    );

    return assignmentResults;
  }

  private buildSearchResponse(
    studentResults: StudentSearchResultDto[],
    parentResults: ParentSearchResultDto[],
    tutorResults: TutorSearchResultDto[],
    assignmentResults: AssignmentSearchResultDto[],
  ) {
    return {
      students: studentResults,
      parents: parentResults,
      tutors: tutorResults,
      studentCount: studentResults.length,
      parentCount: parentResults.length,
      tutorCount: tutorResults.length,
      assignments: assignmentResults,
      assignmentCount: assignmentResults.length,
    };
  }

  /**
   * Build search conditions for query builder
   * Supports full name searching (firstName + lastName) as well as individual field searches
   * Automatically detects multi-word queries and searches full names
   * @private
   */
  /**
   * Build search conditions for students and parents
   * Uses EXACT + PARTIAL matching for firstName and lastName
   * Supports abbreviated searches like "ramya k" for "Ramya Kotireddy"
   * @private
   */
  private buildSearchConditions(alias: string, trimmedQuery: string): string {
    const words = trimmedQuery.split(/\s+/).filter((word) => word.length > 0);

    if (words.length >= 2) {
      // Multi-word search: EXACT + PARTIAL matching
      return `(
        (LOWER(${alias}.firstName) = LOWER(:firstName) AND LOWER(${alias}.lastName) = LOWER(:lastName))
        OR (LOWER(${alias}.firstName) = LOWER(:firstName) AND ${alias}.lastName ILIKE :lastNamePartial)
        OR (${alias}.firstName ILIKE :firstNamePartial AND LOWER(${alias}.lastName) = LOWER(:lastName))
        OR ${alias}.email ILIKE :email
      )`;
    }

    // Single-word search: partial matching
    return `(
      ${alias}.firstName ILIKE :firstName
      OR ${alias}.lastName ILIKE :lastName
      OR ${alias}.email ILIKE :email
    )`;
  }

  /**
   * Build search parameters for query builder
   * Handles both single-word and multi-word (full name) searches
   * For multi-word: Uses exact + partial matching parameters (supports abbreviations)
   * For single-word: Uses partial matching parameters
   * @private
   */
  private buildSearchParameters(searchQuery: string): Record<string, unknown> {
    const words = searchQuery.split(/\s+/).filter((word) => word.length > 0);

    if (words.length >= 2) {
      // Multi-word search: EXACT + PARTIAL matching
      return {
        firstName: words[0],
        lastName: words.at(-1),
        firstNamePartial: `${words[0]}%`,
        lastNamePartial: `${words.at(-1)}%`,
        email: `%${searchQuery}%`,
      };
    }

    // Single word search: use partial match for all fields
    return {
      firstName: `%${searchQuery}%`,
      lastName: `%${searchQuery}%`,
      email: `%${searchQuery}%`,
    };
  }
}
