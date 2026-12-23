/** Mirrors `ErrorCode` in `src-tauri/src/error.rs`, plus `unknown` for errors that don't come from our backend. */
export type ErrorCode =
    'file_unreadable' | 'unsupported_format' | 'seek_failed' | 'audio_output_unavailable' | 'unknown';

export interface AppError {
    code: ErrorCode;
    /** English technical detail, meant for logs and tooltips rather than as UI text. */
    message: string;
}

export function toAppError(error: unknown): AppError {
    if (isAppError(error)) {
        return error;
    }
    return { code: 'unknown', message: String(error) };
}

function isAppError(error: unknown): error is AppError {
    return typeof error === 'object' && error !== null && 'code' in error && 'message' in error;
}
