import {
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from "@nestjs/swagger";
import {
  Controller,
  Post,
  Body,
  Get,
  Res,
  Param,
  Req,
  Query,
  UseGuards,
  RequestMethod,
} from "@nestjs/common";
import { BaseController } from "@common/controller/base.controller";
import { Response, Request } from "express";
import { CurrentUser } from "@common/decorators/current-user.decorator";
import { JwtUser } from "@common/types/jwt-user.type";
import { UserService } from "./user.service";
import {
  CREATE_USER_WITH_DETAILS_API_OPERATION,
  CREATE_USER_WITH_DETAILS_SUCCESS_RESPONSE,
  UPDATE_USER_API_OPERATION,
  UPDATE_USER_SUCCESS_RESPONSE,
  DELETE_USER_API_OPERATION,
  DELETE_USER_SUCCESS_RESPONSE,
  LOGIN_USER_API_OPERATION,
  LOGIN_USER_SUCCESS_RESPONSE,
  GET_ALL_USERS_API_OPERATION,
  GET_ALL_USERS_SUCCESS_RESPONSE,
  GET_USER_BY_ID_API_OPERATION,
  GET_USER_BY_ID_SUCCESS_RESPONSE,
  RESET_PASSWORD_SUCCESS_RESPONSE,
  ADMIN_RESET_PASSWORD_API_OPERATION,
  ADMIN_RESET_PASSWORD_SUCCESS_RESPONSE,
  FORGOT_PASSWORD_API_OPERATION,
  FORGOT_PASSWORD_SUCCESS_RESPONSE,
  UPDATE_PASSWORD_API_OPERATION,
  UPDATE_PASSWORD_SUCCESS_RESPONSE,
  UPDATE_USER_STATUS_API_OPERATION,
  UPDATE_USER_STATUS_SUCCESS_RESPONSE,
  RESET_PASSWORD_API_OPERATION,
  LOGOUT_API_OPERATION,
  LOGOUT_SUCCESS_RESPONSE,
  GET_ALL_TUTORS_API_OPERATION,
  GET_ALL_TUTORS_SUCCESS_RESPONSE,
} from "@swagger/user/user.crud.constants";
import {
  CreateUserWithDetailsDto,
  UpdateUserWithDetailsDto,
  LoginDto,
  ResetPasswordDto,
  AdminResetPasswordDto,
  ForgotPasswordDto,
  UpdatePasswordDto,
  UserStatusDto,
  UserResponseDto,
  LogoutDto,
  TutorQueryDto,
} from "./dto/user.dto";
import {
  PaginatedResponseDto,
  UserSearchPaginationDto,
} from "@common/dto/pagination.dto";
import { RequirePermissions } from "@common/decorators/permissions.decorator";
import { PermissionGuard } from "@common/guards/permission.guard";
import { RoleGuard } from "@common/guards/role.guard";
import { AppException } from "@exception/app.exception";
import { ErrorCodes } from "@exception/error-codes";
import { CustomExceptionSource } from "@exception/custom-exception.types";

@ApiTags("User")
@Controller("user")
@ApiSecurity("accessToken")
@ApiSecurity("apiSecretKey")
@UseGuards(PermissionGuard, RoleGuard)
export class UserController extends BaseController {
  constructor(private readonly userService: UserService) {
    super(UserController.name);
  }

  @Post()
  @ApiOperation(CREATE_USER_WITH_DETAILS_API_OPERATION)
  @ApiBody({ type: CreateUserWithDetailsDto })
  @ApiOkResponse(CREATE_USER_WITH_DETAILS_SUCCESS_RESPONSE)
  @RequirePermissions("user:create")
  async createUser(
    @Res() res: Response,
    @Body() createUserWithDetailsDto: CreateUserWithDetailsDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "createUser",
      () =>
        this.userService.createUserWithDetails(
          createUserWithDetailsDto,
          currentUser,
        ),
      RequestMethod.POST,
    );
  }

  @Get()
  @ApiOperation(GET_ALL_USERS_API_OPERATION)
  @ApiOkResponse({
    ...GET_ALL_USERS_SUCCESS_RESPONSE,
    type: PaginatedResponseDto<UserResponseDto>,
  })
  @RequirePermissions("user:list")
  async getAllUsers(
    @Res() res: Response,
    @Query() paginationDto: UserSearchPaginationDto,
  ) {
    return this.handleRequest(
      res,
      "getAllUsers",
      () =>
        this.userService.getAllUsersPaginated(
          paginationDto.page,
          paginationDto.limit,
          paginationDto.sortBy,
          paginationDto.sortOrder,
          {
            searchParam: paginationDto.searchParam,
            type: paginationDto.type,
            status: paginationDto.status,
            createdFrom: paginationDto.createdFrom,
            createdTo: paginationDto.createdTo,
          },
        ),
      RequestMethod.GET,
    );
  }

  @Get("tutors/list")
  @ApiOperation(GET_ALL_TUTORS_API_OPERATION)
  @ApiOkResponse(GET_ALL_TUTORS_SUCCESS_RESPONSE)
  @RequirePermissions("user:list")
  async getAllTutors(@Res() res: Response, @Query() query: TutorQueryDto) {
    return this.handleRequest(
      res,
      "getAllTutors",
      () =>
        this.userService.getAllTutorsPaginated(
          query.page,
          query.limit,
          query.sortBy,
          query.sortOrder,
          query.searchParam,
          query.status,
        ),
      RequestMethod.GET,
    );
  }

  @Get(":id")
  @ApiOperation(GET_USER_BY_ID_API_OPERATION)
  @ApiOkResponse({
    ...GET_USER_BY_ID_SUCCESS_RESPONSE,
    type: UserResponseDto,
  })
  @RequirePermissions("user:read")
  async getUserById(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "getUserById",
      () => this.userService.getUserById(id),
      RequestMethod.GET,
    );
  }

  @Post("update/:id")
  @ApiOperation(UPDATE_USER_API_OPERATION)
  @ApiBody({ type: UpdateUserWithDetailsDto })
  @ApiOkResponse(UPDATE_USER_SUCCESS_RESPONSE)
  @RequirePermissions("user:update")
  async updateUser(
    @Res() res: Response,
    @Param("id") id: string,
    @Body() updateUserWithDetailsDto: UpdateUserWithDetailsDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "updateUser",
      () =>
        this.userService.updateUserWithDetails(
          id,
          updateUserWithDetailsDto,
          currentUser,
        ),
      RequestMethod.POST,
    );
  }

  @Post("delete/:id")
  @ApiOperation(DELETE_USER_API_OPERATION)
  @ApiOkResponse(DELETE_USER_SUCCESS_RESPONSE)
  @RequirePermissions("user:delete")
  async deleteUser(@Res() res: Response, @Param("id") id: string) {
    return this.handleRequest(
      res,
      "deleteUser",
      async () => {
        await this.userService.deleteUser(id);
        return { success: true };
      },
      RequestMethod.POST,
    );
  }

  @Post("login")
  @ApiOperation(LOGIN_USER_API_OPERATION)
  @ApiBody({ type: LoginDto })
  @ApiOkResponse(LOGIN_USER_SUCCESS_RESPONSE)
  async login(
    @Res() res: Response,
    @Body() loginDto: LoginDto,
    @Req() req: Request,
  ) {
    // Extract IP address from request
    const ipAddress =
      req.ip ||
      req.connection.remoteAddress ||
      req.socket.remoteAddress ||
      req.headers["x-forwarded-for"]?.toString().split(",")[0]?.trim() ||
      req.headers["x-real-ip"]?.toString() ||
      "unknown";

    return this.handleRequest(
      res,
      "login",
      () =>
        this.userService.login(
          loginDto.usernameOrEmail,
          loginDto.password,
          ipAddress,
        ),
      RequestMethod.POST,
    );
  }

  @Post("logout")
  @ApiOperation(LOGOUT_API_OPERATION)
  @ApiBody({ type: LogoutDto })
  @ApiOkResponse(LOGOUT_SUCCESS_RESPONSE)
  async logout(
    @Res() res: Response,
    @Body() logoutDto: LogoutDto,
    @Req() req: Request,
  ) {
    return this.handleRequest(
      res,
      "logout",
      async () => {
        // Extract authenticated user ID from JWT token if available
        const currentUser = req["user"] as JwtUser | undefined;
        const authenticatedUserId = currentUser?.sub;

        // Extract user ID from request body
        const bodyUserId = logoutDto.userId;

        // Security check: If both JWT and body userId are present, they must match
        if (authenticatedUserId && bodyUserId) {
          if (authenticatedUserId !== bodyUserId) {
            throw new AppException(
              ErrorCodes.INSUFFICIENT_PERMISSIONS,
              new CustomExceptionSource(this.constructor.name, "logout"),
            );
          }
        }

        // Determine which user ID to use for logout
        // Prefer authenticated user ID from JWT if available, otherwise use body userId
        const userId = authenticatedUserId || bodyUserId;

        if (!userId) {
          // If no user ID is provided and JWT is invalid, return success anyway
          return {
            success: true,
            message: "Logout completed (no valid session found)",
          };
        }

        return await this.userService.logout(userId);
      },
      RequestMethod.POST,
    );
  }

  @Post("reset-password")
  @ApiOperation(RESET_PASSWORD_API_OPERATION)
  @ApiBody({ type: ResetPasswordDto })
  @ApiOkResponse(RESET_PASSWORD_SUCCESS_RESPONSE)
  async resetPassword(
    @Res() res: Response,
    @Body() resetPasswordDto: ResetPasswordDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "resetPassword",
      () =>
        this.userService.resetPassword(
          currentUser.sub, // Use current user's ID
          resetPasswordDto.oldPassword,
          resetPasswordDto.newPassword,
        ),
      RequestMethod.POST,
    );
  }

  @Post("admin/reset-password")
  @ApiOperation(ADMIN_RESET_PASSWORD_API_OPERATION)
  @ApiBody({ type: AdminResetPasswordDto })
  @ApiOkResponse(ADMIN_RESET_PASSWORD_SUCCESS_RESPONSE)
  @RequirePermissions("user:admin-reset-password")
  async adminResetPassword(
    @Res() res: Response,
    @Body() adminResetPasswordDto: AdminResetPasswordDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "adminResetPassword",
      () =>
        this.userService.adminResetPassword(
          adminResetPasswordDto.userId,
          adminResetPasswordDto.newPassword,
          currentUser,
        ),
      RequestMethod.POST,
    );
  }

  @Post("forgot-password")
  @ApiOperation(FORGOT_PASSWORD_API_OPERATION)
  @ApiBody({ type: ForgotPasswordDto })
  @ApiOkResponse(FORGOT_PASSWORD_SUCCESS_RESPONSE)
  async forgotPassword(
    @Res() res: Response,
    @Body() forgotPasswordDto: ForgotPasswordDto,
  ) {
    return this.handleRequest(
      res,
      "forgotPassword",
      () => this.userService.forgotPassword(forgotPasswordDto.email),
      RequestMethod.POST,
    );
  }

  @Post("update-password")
  @ApiOperation(UPDATE_PASSWORD_API_OPERATION)
  @ApiBody({ type: UpdatePasswordDto })
  @ApiOkResponse(UPDATE_PASSWORD_SUCCESS_RESPONSE)
  async updatePassword(
    @Res() res: Response,
    @Body() updatePasswordDto: UpdatePasswordDto,
  ) {
    return this.handleRequest(
      res,
      "updatePassword",
      () =>
        this.userService.updatePassword(
          updatePasswordDto.resetToken,
          updatePasswordDto.newPassword,
        ),
      RequestMethod.POST,
    );
  }

  @Post("status/:id")
  @ApiOperation(UPDATE_USER_STATUS_API_OPERATION)
  @ApiBody({ type: UserStatusDto })
  @ApiOkResponse(UPDATE_USER_STATUS_SUCCESS_RESPONSE)
  @RequirePermissions("user:status-update")
  async updateUserStatus(
    @Res() res: Response,
    @Param("id") id: string,
    @Body() userStatusDto: UserStatusDto,
  ) {
    return this.handleRequest(
      res,
      "updateUserStatus",
      () => this.userService.updateUserStatus(id, userStatusDto.isActive),
      RequestMethod.POST,
    );
  }

  // Example method showing how to access current user details using @Req()
  @Get("profile")
  @ApiOperation({ summary: "Get current user profile" })
  @ApiOkResponse({ description: "User profile retrieved successfully" })
  async getCurrentUserProfile(@Res() res: Response, @Req() req: Request) {
    // Access user details from the JWT token
    const currentUser = req["user"] as JwtUser;

    return this.handleRequest(
      res,
      "getCurrentUserProfile",
      () => this.userService.getUserById(currentUser.sub), // sub contains the user ID
      RequestMethod.GET,
    );
  }

  // Example method showing how to pass user details to service
  @Post("update-profile")
  @ApiOperation({ summary: "Update current user profile" })
  @ApiBody({ type: UpdateUserWithDetailsDto })
  @ApiOkResponse({ description: "Profile updated successfully" })
  async updateMyProfile(
    @Res() res: Response,
    @Body() updateUserWithDetailsDto: UpdateUserWithDetailsDto,
    @CurrentUser() currentUser: JwtUser,
  ) {
    return this.handleRequest(
      res,
      "updateMyProfile",
      () =>
        this.userService.updateUserWithDetails(
          currentUser.sub, // User ID from JWT
          updateUserWithDetailsDto,
          currentUser, // Pass entire user object to service
        ),
      RequestMethod.POST,
    );
  }
}
