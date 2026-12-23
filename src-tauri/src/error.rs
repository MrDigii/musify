use serde::{Serialize, Serializer};

#[derive(Debug, thiserror::Error)]
pub enum Error {
    #[error("could not open file: {0}")]
    Io(#[from] std::io::Error),

    #[error("unsupported audio format: {0}")]
    Decoder(#[from] rodio::decoder::DecoderError),

    #[error("seeking failed: {0}")]
    Seek(#[from] rodio::source::SeekError),

    #[error("audio output unavailable: {0}")]
    AudioOutput(String),
}

/// Stable identifiers the frontend maps to localized messages.
/// Keep in sync with `ErrorCode` in `src/app/shared/errors/app-error.ts`.
#[derive(Clone, Copy, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum ErrorCode {
    FileUnreadable,
    UnsupportedFormat,
    SeekFailed,
    AudioOutputUnavailable,
}

impl Error {
    pub fn code(&self) -> ErrorCode {
        match self {
            Error::Io(_) => ErrorCode::FileUnreadable,
            Error::Decoder(_) => ErrorCode::UnsupportedFormat,
            Error::Seek(_) => ErrorCode::SeekFailed,
            Error::AudioOutput(_) => ErrorCode::AudioOutputUnavailable,
        }
    }
}

#[derive(Serialize)]
struct ErrorPayload {
    code: ErrorCode,
    message: String,
}

// Tauri hands command errors to the frontend as JSON: `{ "code": "...", "message": "..." }`.
// The message is English technical detail for logs; the UI shows a text based on the code.
impl Serialize for Error {
    fn serialize<S: Serializer>(&self, serializer: S) -> std::result::Result<S::Ok, S::Error> {
        ErrorPayload {
            code: self.code(),
            message: self.to_string(),
        }
        .serialize(serializer)
    }
}

pub type Result<T> = std::result::Result<T, Error>;
