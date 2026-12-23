import { Pipe, type PipeTransform } from '@angular/core';

import type { AppError, ErrorCode } from './app-error';

// Replaced by translation keys (`errors.<code>`) once the app gets localization.
const MESSAGES: Record<ErrorCode, string> = {
    file_unreadable: 'Die Datei konnte nicht geöffnet werden.',
    unsupported_format: 'Dieses Audioformat wird nicht unterstützt.',
    seek_failed: 'An diese Stelle kann nicht gesprungen werden.',
    audio_output_unavailable: 'Kein Audioausgabegerät verfügbar.',
    unknown: 'Ein unerwarteter Fehler ist aufgetreten.',
};

@Pipe({ name: 'errorMessage' })
export class ErrorMessagePipe implements PipeTransform {
    transform(error: AppError): string {
        return MESSAGES[error.code] ?? MESSAGES.unknown;
    }
}
