import { Matches, ValidationOptions } from "class-validator";

/**
 * Validates that a person name (firstName, lastName) starts with a letter
 * and can only contain letters, spaces, backticks, and apostrophes.
 *
 * Pattern: /^[a-zA-Z][a-zA-Z `']*$/
 * - Must start with a letter
 * - Can contain letters, spaces, backticks (`), and apostrophes (')
 *
 * @param validationOptions - Optional validation options to customize error messages
 * @returns A Matches decorator with the person name validation pattern
 *
 * @example
 * ```typescript
 * class UserDto {
 *   @IsPersonName()
 *   firstName: string;
 *
 *   @IsPersonName({ message: "Custom error message" })
 *   lastName: string;
 * }
 * ```
 */
export function IsPersonName(validationOptions?: ValidationOptions) {
  return Matches(/^[a-zA-Z][a-zA-Z `'-]*$/, {
    message:
      "Name must start with a letter and can only contain letters, spaces, backticks, hyphens, and apostrophes",
    ...validationOptions,
  });
}
