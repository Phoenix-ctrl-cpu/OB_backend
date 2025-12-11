/**
 * Type Guards and Type Safety Utilities
 *
 * This file contains common type guards and utilities to help with type safety
 * and eliminate the need for 'any' types throughout the codebase.
 */

/**
 * Type guard to check if a value is a string
 */
export function isString(value: unknown): value is string {
  return typeof value === "string";
}

/**
 * Type guard to check if a value is a number
 */
export function isNumber(value: unknown): value is number {
  return typeof value === "number" && !Number.isNaN(value);
}

/**
 * Type guard to check if a value is a boolean
 */
export function isBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}

/**
 * Type guard to check if a value is an array
 */
export function isArray<T>(value: unknown): value is T[] {
  return Array.isArray(value);
}

/**
 * Type guard to check if a value is an object (not null, not array)
 */
export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Type guard to check if a value is null or undefined
 */
export function isNullish(value: unknown): value is null | undefined {
  return value === null || value === undefined;
}

/**
 * Type guard to check if a value is not null or undefined
 */
export function isNotNullish<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

/**
 * Type guard to check if a value is a function
 */
export function isFunction(
  value: unknown,
): value is (...args: unknown[]) => unknown {
  return typeof value === "function";
}

/**
 * Type guard to check if a value is a Date object
 */
export function isDate(value: unknown): value is Date {
  return value instanceof Date;
}

/**
 * Type guard to check if a value is a valid UUID
 * Includes length check to prevent ReDoS attacks
 */
export function isUUID(value: unknown): value is string {
  if (!isString(value)) return false;
  // UUID format is exactly 36 characters (32 hex + 4 hyphens)
  if (value.length !== 36) return false;
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(value);
}

/**
 * Type guard to check if a value is a valid email
 * Includes length check to prevent ReDoS attacks
 */
export function isEmail(value: unknown): value is string {
  if (!isString(value)) return false;
  // RFC 5321 specifies maximum email length of 254 characters
  if (value.length > 254) return false;
  // Use a safer regex pattern that avoids catastrophic backtracking
  // This pattern is a good balance between correctness and safety.
  const emailRegex = /^[^\s@]+@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
  return emailRegex.test(value);
}

/**
 * Type guard to check if a value is a non-empty string
 */
export function isNonEmptyString(value: unknown): value is string {
  return isString(value) && value.trim().length > 0;
}

/**
 * Type guard to check if a value is a positive number
 */
export function isPositiveNumber(value: unknown): value is number {
  return isNumber(value) && value > 0;
}

/**
 * Type guard to check if a value is a non-negative number
 */
export function isNonNegativeNumber(value: unknown): value is number {
  return isNumber(value) && value >= 0;
}

/**
 * Type guard to check if a value is an integer
 */
export function isInteger(value: unknown): value is number {
  return isNumber(value) && Number.isInteger(value);
}

/**
 * Type guard to check if a value is a valid URL
 */
export function isURL(value: unknown): value is string {
  if (!isString(value)) return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Type guard to check if an object has a specific property
 */
export function hasProperty<K extends string>(
  obj: unknown,
  key: K,
): obj is Record<K, unknown> {
  return isObject(obj) && key in obj;
}

/**
 * Type guard to check if an object has all required properties
 */
export function hasAllProperties<K extends string>(
  obj: unknown,
  keys: K[],
): obj is Record<K, unknown> {
  return isObject(obj) && keys.every((key) => key in obj);
}

/**
 * Type guard to check if a value is a valid JSON string
 */
export function isJSONString(value: unknown): value is string {
  if (!isString(value)) return false;
  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Type guard to check if a value is a valid JSON object
 */
export function isJSONObject(value: unknown): value is Record<string, unknown> {
  if (!isString(value)) return false;
  try {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const parsed = JSON.parse(value);
    return isObject(parsed);
  } catch {
    return false;
  }
}

/**
 * Type guard to check if a value is a valid JSON array
 */
export function isJSONArray<T>(value: unknown): value is T[] {
  if (!isString(value)) return false;
  try {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const parsed = JSON.parse(value);
    return isArray(parsed);
  } catch {
    return false;
  }
}

/**
 * Type guard to check if a value is a valid enum value
 */
export function isEnumValue<T extends Record<string, string | number>>(
  value: unknown,
  enumObject: T,
): value is T[keyof T] {
  return Object.values(enumObject).includes(value as T[keyof T]);
}

/**
 * Type guard to check if a value is a valid date string (ISO format)
 */
export function isISODateString(value: unknown): value is string {
  if (!isString(value)) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString() === value;
}

/**
 * Type guard to check if a value is a valid timestamp (number)
 */
export function isTimestamp(value: unknown): value is number {
  if (!isNumber(value)) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime());
}

/**
 * Type guard to check if a value is a valid HTTP status code
 */
export function isHttpStatusCode(value: unknown): value is number {
  return isInteger(value) && value >= 100 && value < 600;
}

/**
 * Type guard to check if a value is a valid HTTP method
 */
export function isHttpMethod(
  value: unknown,
): value is "GET" | "POST" | "PUT" | "DELETE" | "PATCH" | "HEAD" | "OPTIONS" {
  if (!isString(value)) return false;
  const validMethods = [
    "GET",
    "POST",
    "PUT",
    "DELETE",
    "PATCH",
    "HEAD",
    "OPTIONS",
  ];
  return validMethods.includes(value.toUpperCase());
}

/**
 * Type guard to check if a value is a valid database ID (UUID or integer)
 */
export function isDatabaseId(value: unknown): value is string | number {
  return isUUID(value) || isInteger(value);
}

/**
 * Type guard to check if a value is a valid pagination limit
 */
export function isPaginationLimit(value: unknown): value is number {
  return isPositiveNumber(value) && value <= 1000; // Reasonable upper limit
}

/**
 * Type guard to check if a value is a valid pagination offset
 */
export function isPaginationOffset(value: unknown): value is number {
  return isNonNegativeNumber(value);
}

/**
 * Type guard to check if a value is a valid sort order
 */
export function isSortOrder(value: unknown): value is "ASC" | "DESC" {
  return (
    isString(value) &&
    (value.toUpperCase() === "ASC" || value.toUpperCase() === "DESC")
  );
}

/**
 * Type guard to check if a value is a valid boolean string
 */
export function isBooleanString(value: unknown): value is "true" | "false" {
  return isString(value) && (value === "true" || value === "false");
}

/**
 * Type guard to check if a value is a valid numeric string
 */
export function isNumericString(value: unknown): value is string {
  if (!isString(value)) return false;
  return !Number.isNaN(Number(value)) && Number.isFinite(Number(value));
}

/**
 * Utility function to safely parse JSON with type checking
 */
export function safeParseJSON<T>(
  value: string,
  typeGuard: (parsed: unknown) => parsed is T,
): T | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const parsed = JSON.parse(value);
    if (typeGuard(parsed)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Utility function to safely get a property from an object
 */
export function safeGetProperty<T, K extends keyof T>(
  obj: T | null | undefined,
  key: K,
): T[K] | undefined {
  if (obj === null || obj === undefined) return undefined;
  return obj[key];
}

/**
 * Utility function to safely call a function with type checking
 */
export function safeCall<T extends (...args: unknown[]) => unknown>(
  fn: T | null | undefined,
  ...args: Parameters<T>
): ReturnType<T> | undefined {
  if (!isFunction(fn)) return undefined;
  try {
    return fn(...args) as ReturnType<T>;
  } catch {
    return undefined;
  }
}
