# Architecture

## Overview

```
┌──────────────────────────── Tauri window ────────────────────────────┐
│  Angular (system webview: WebKit on macOS, WebView2 on Windows)      │
│    pages · signal stores · visualizer (canvas)                       │
│                  │  invoke(command)        ▲  events                 │
│                  ▼                         │                         │
│  Rust backend                                                        │
│    audio engine ── rodio: decoder (symphonia) · output (cpal)        │
│    library      ── scanner (walkdir) ── tags/covers (lofty)          │
│    database     ── SQLite (rusqlite)                                 │
└──────────────────────────────────────────────────────────────────────┘
```

Tauri renders the UI in the operating system's webview instead of shipping Chromium, which keeps memory usage and bundle size low.

## Key decisions

### Audio playback happens in Rust

The system webviews differ in which codecs `<audio>` supports (OGG and FLAC are unreliable in WebKit). Decoding and output therefore live in the backend:

- **rodio** provides the playback queue (play/pause, seek, volume) on top of:
    - **symphonia**, which decodes MP3, FLAC, OGG/Vorbis and WAV in pure Rust,
    - **cpal**, which writes samples to the audio device.

The device sink is not `Send` on every platform, so it lives on a dedicated thread for the lifetime of the app (`player/output.rs`). The `rodio::Player` connected to it is thread-safe and is held in Tauri's managed state, where commands control it directly. A ticker thread pushes the player state to the frontend every 200 ms while playing.

This gives identical behaviour on every platform, enables gapless playback and gives direct access to the samples, which the visualizer needs (FFT computed in Rust, spectrum streamed to the frontend).

### The backend owns the data

The library lives in a SQLite database in the app data directory, accessed with **rusqlite**. The frontend requests data through commands (`get_albums(filter, sort)`) and never sends SQL. Tags and embedded cover art are read with **lofty**; covers are cached as image files and served to the webview through Tauri's asset protocol rather than as base64 over IPC.

### Frontend state with signals, zoneless

Angular runs without Zone.js. Change detection is driven by signals only. Shared state lives in root-provided services that expose read-only signals and wrap the Tauri API.

## Frontend ↔ backend communication

| Direction       | Mechanism                                | Used for                                                      |
| --------------- | ---------------------------------------- | ------------------------------------------------------------- |
| Frontend → Rust | `invoke('command', args)` → `Promise<T>` | actions and queries (play, seek, get albums)                  |
| Rust → frontend | events (`emit` / `listen`)               | playback position, player state, scan progress, spectrum data |
| Webview → files | asset protocol (`convertFileSrc`)        | cover images                                                  |

## Localization

The UI will be available in several languages, switchable at runtime. Languages: German and English first, more later.

- **Backend:** Rust never produces user-facing text. Errors reach the frontend as `{ code, message }`; `code` is a stable identifier (`unsupported_format`), `message` is English detail for logs.
- **Frontend:** all user-facing text is resolved in the frontend. Error codes are mapped to text in one place (`ErrorMessagePipe`).
- **Planned library:** [Transloco](https://jsverse.gitbook.io/transloco), because it switches languages at runtime without a reload and loads translation files lazily. Angular's built-in i18n (`@angular/localize`) is ruled out: it compiles one build per language, which does not fit a desktop app with an in-app language setting.
- **Key scheme (planned):** `<feature>.<key>`, e.g. `player.nothingPlaying`, and `errors.<code>` for backend errors.
- Zard ships its own i18n (`shared/core/i18n`) for its component labels; its locale is kept in sync with the app language.

## Platform notes

- **macOS:** overlay title bar with the traffic lights inside the sidebar; drag regions via `data-tauri-drag-region`.
- **Windows:** native title bar; WebView2 is preinstalled on Windows 10/11.
- **Linux:** WebKitGTK; not actively tested.
