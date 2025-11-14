import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from "class-validator";

/**
 * Validates that the date of birth is:
 * 1. Not in the future
 * 2. At least 3 years ago from today (checking exact year, month, and day)
 *
 * Example: If today is November 6, 2025:
 * - Valid: November 6, 2022 (exactly 3 years old) or earlier
 * - Invalid: November 7, 2022 (not yet 3 years old)
 */
export function IsStudentDateOfBirth(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: "isStudentDateOfBirth",
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          // If value is null or undefined, let other validators handle it (e.g., @IsOptional)
          if (value === null || value === undefined || value === "") {
            return true;
          }

          // Parse the date string (YYYY-MM-DD format)
          const dateStr = value as string;
          const dateOfBirth = new Date(dateStr + "T00:00:00"); // Add time to avoid timezone issues

          // Get today's date at midnight for accurate comparison
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          // Check if date is valid
          if (Number.isNaN(dateOfBirth.getTime())) {
            return false;
          }

          // Check if date is in the future
          if (dateOfBirth.getTime() > today.getTime()) {
            return false;
          }

          // Calculate the exact date 3 years ago from today
          // This ensures we check year, month, AND day
          const threeYearsAgo = new Date(today);
          threeYearsAgo.setFullYear(today.getFullYear() - 3);

          // Student must be born on or before the date 3 years ago
          // Example: Today is Nov 6, 2025 -> threeYearsAgo is Nov 6, 2022
          //   - Nov 6, 2022 (exactly 3 years) -> VALID
          //   - Nov 7, 2022 (not yet 3 years) -> INVALID
          //   - Nov 5, 2022 (more than 3 years) -> VALID
          if (dateOfBirth.getTime() > threeYearsAgo.getTime()) {
            return false;
          }

          return true;
        },
        defaultMessage(args: ValidationArguments) {
          const value: unknown = args.value;
          if (!value) {
            return "Date of birth is required";
          }

          const dateStr = value as string;
          const dateOfBirth = new Date(dateStr + "T00:00:00");
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          if (Number.isNaN(dateOfBirth.getTime())) {
            return "Date of birth must be a valid date";
          }

          if (dateOfBirth.getTime() > today.getTime()) {
            return "Date of birth cannot be in the future";
          }

          const threeYearsAgo = new Date(today);
          threeYearsAgo.setFullYear(today.getFullYear() - 3);

          if (dateOfBirth.getTime() > threeYearsAgo.getTime()) {
            // Calculate how old the student would be
            const ageInDays = Math.floor(
              (today.getTime() - dateOfBirth.getTime()) / (1000 * 60 * 60 * 24),
            );
            const ageInYears = Math.floor(ageInDays / 365.25);
            return `Student must be at least 3 years old (current age: approximately ${ageInYears} years)`;
          }

          return "Date of birth is invalid";
        },
      },
    });
  };
}
