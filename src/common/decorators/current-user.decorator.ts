import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { JwtUser } from "@common/types/jwt-user.type";

/**
 * Custom decorator to extract current user from request
 * Usage: @CurrentUser() user: any
 */
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): JwtUser => {
    const request: { user: JwtUser } = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
