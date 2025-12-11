/**
 * Utility functions for CSV generation
 */

/**
 * Converts an array of objects to CSV format
 * @param data Array of objects to convert
 * @param headers Optional array of headers to use (if not provided, will use object keys)
 * @returns CSV string
 */
export function convertToCSV(
  data: Record<string, string>[],
  headers?: string[],
): string {
  if (!data || data.length === 0) {
    return "";
  }

  // Use provided headers or extract from first object
  const csvHeaders = headers || Object.keys(data[0]);

  // Create CSV header row
  const headerRow = csvHeaders
    .map((header) => escapeCsvValue(header))
    .join(",");

  // Create CSV data rows
  const dataRows = data.map((row) => {
    return csvHeaders
      .map((header) => {
        const value = row[header];
        return escapeCsvValue(value);
      })
      .join(",");
  });

  // Combine header and data rows
  return [headerRow, ...dataRows].join("\n");
}

/**
 * Converts a single row object to CSV format
 * @param row Object to convert to CSV row
 * @param headers Array of headers in order
 * @returns CSV row string
 */
export function convertRowToCSV(
  row: Record<string, unknown>,
  headers: string[],
): string {
  return headers
    .map((header) => {
      const value = row[header];
      return escapeCsvValue(value);
    })
    .join(",");
}

/**
 * Converts headers array to CSV header row
 * @param headers Array of header names
 * @returns CSV header row string
 */
export function convertHeadersToCSV(headers: string[]): string {
  return headers.map((header) => escapeCsvValue(header)).join(",");
}

/**
 * Escapes CSV values to handle special characters and prevent formula injection
 * @param value Value to escape (can be any type, will be converted to string)
 * @returns Escaped value
 */
function escapeCsvValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }

  // Handle different value types explicitly to avoid Object stringification
  let stringValue: string;
  if (value instanceof Date) {
    // Format Date objects as ISO date string (YYYY-MM-DD)
    stringValue = value.toISOString().split("T")[0] || value.toISOString();
  } else if (Array.isArray(value)) {
    // Handle arrays by converting to JSON string
    stringValue = JSON.stringify(value);
  } else if (typeof value === "object") {
    // Handle plain objects by converting to JSON string
    // Note: typeof null === "object" in JavaScript, but we already checked for null above
    stringValue = JSON.stringify(value);
  } else if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean" ||
    typeof value === "bigint" ||
    typeof value === "symbol"
  ) {
    // Handle primitives explicitly - safe to use String() here
    stringValue = String(value);
  } else {
    // Fallback for any unexpected type (e.g., functions, symbols)
    // Try JSON.stringify first, if that fails, use a safe string representation
    const jsonString = JSON.stringify(value);
    if (jsonString !== undefined) {
      stringValue = jsonString;
    } else if (typeof value === "function") {
      // Functions can't be stringified, use function name or [Function]
      stringValue = value.name ? `[Function: ${value.name}]` : "[Function]";
    } else {
      // For any other unexpected type, use a safe string representation
      // Avoid String() on objects to prevent [object Object]
      stringValue = `[${typeof value}]`;
    }
  }

  // Prevent CSV formula injection by neutralizing dangerous leading characters
  // Prefix with tab character to prevent Excel/Google Sheets from interpreting as formula
  const dangerousFormulaChars = ["=", "+", "-", "@"];
  const startsWithFormulaChar = dangerousFormulaChars.some((char) =>
    stringValue.startsWith(char),
  );
  if (startsWithFormulaChar) {
    stringValue = `\t${stringValue}`;
  }

  // If value contains comma, newline, or quote, wrap in quotes and escape quotes
  if (
    stringValue.includes(",") ||
    stringValue.includes("\n") ||
    stringValue.includes('"')
  ) {
    return `"${stringValue.replaceAll('"', '""')}"`;
  }

  return stringValue;
}
