/**
 * Creates a standardized success response object.
 *
 * @param {unknown} data - The data to return to the client.
 * @param {string} message - Optional message to display to the client.
 * @returns {object} A formatted success response object.
 */
export const successResponse = (data: unknown, message?: string) => ({
    message,
    data,
});

/**
 * Creates a standardized error response object.
 * This ensures all API errors follow the same format for consistent client handling.
 *
 * @param {string} message - The error message to display to the client.
 * @param {string} code - The error code for programmatic handling.
 * @returns {object} A formatted error response object.
 */
export const errorResponse = (message: string, code: string) => ({
    success: false,
    error: {
        message,
        code,
    },
    timestamp: new Date().toISOString(),
});