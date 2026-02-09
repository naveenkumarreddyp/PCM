// Response helper utilities for consistent API responses

export interface SuccessResponse<T> {
    success: true;
    data: T;
    message?: string;
}

export interface ListResponse<T> {
    success: true;
    data: T[];
    count: number;
}

export interface ErrorResponse {
    success: false;
    error: string;
    message?: string;
}

export type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;

export function successResponse<T>(data: T, message?: string): SuccessResponse<T> {
    return {
        success: true,
        data,
        message: message || 'Operation completed successfully',
    };
}

export function listResponse<T>(data: T[]): ListResponse<T> {
    return {
        success: true,
        data,
        count: data.length,
    };
}

export function errorResponse(error: string, message?: string): ErrorResponse {
    return {
        success: false,
        error,
        message: message || 'Operation failed',
    };
}
