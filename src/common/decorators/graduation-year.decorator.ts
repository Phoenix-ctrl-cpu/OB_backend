import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from "class-validator";

/**
 * Validates that the graduation year is:
 * 1. A valid 4-digit year (YYYY format)
 * 2. Not more than 20 years in the past
 * 3. Not more than 20 years in the future
 *
 * Example: If today is 2025:
 * - Valid: 2005 to 2045
 * - Invalid: 2004 (too far in past), 2046 (too far in future)
 */
export function IsGraduationYear(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: "isGraduationYear",
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          // If value is null or undefined, let other validators handle it (e.g., @IsOptional)
          if (value === null || value === undefined || value === "") {
            return true;
          }

          // Check if value is a number
          const year =
            typeof value === "string" ? Number.parseInt(value, 10) : value;

          // Check if it's a valid number
          if (typeof year !== "number" || Number.isNaN(year)) {
            return false;
          }

          // Check if it's a 4-digit year
          if (year < 1000 || year > 9999) {
            return false;
          }

          // Get current year
          const currentYear = new Date().getFullYear();

          // Allow graduation years from 20 years ago to 20 years in the future
          // This covers students who graduated in the past and future students
          const minYear = currentYear - 20;
          const maxYear = currentYear + 20;

          if (year < minYear || year > maxYear) {
            return false;
          }

          return true;
        },
        defaultMessage(args: ValidationArguments) {
          const value: unknown = args.value;
          if (!value) {
            return "Graduation year is required";
          }

          const year =
            typeof value === "string" ? Number.parseInt(value, 10) : value;
          const currentYear = new Date().getFullYear();

          if (typeof year !== "number" || Number.isNaN(year)) {
            return "Graduation year must be a valid number";
          }

          if (year < 1000 || year > 9999) {
            return "Graduation year must be a 4-digit year (YYYY format)";
          }

          const minYear = currentYear - 20;
          const maxYear = currentYear + 20;

          if (year < minYear) {
            return `Graduation year cannot be earlier than ${minYear}`;
          }

          if (year > maxYear) {
            return `Graduation year cannot be later than ${maxYear}`;
          }

          return "Graduation year is invalid";
        },
      },
    });
  };
}
