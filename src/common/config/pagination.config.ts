/**
 * Centralized pagination configuration for the entire application
 */
export const PaginationConfig = {
  // Default pagination values
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
  DEFAULT_SORT_BY: "createdAt",
  DEFAULT_SORT_ORDER: "DESC" as const,
};
