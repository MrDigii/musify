# Architecture

## Overview

```
┌──────────────────────────── Tauri window ────────────────────────────┐
│  Angular (system webview: WebKit on macOS, WebView2 on Windows)      │
│    pages · signal stores · visualizer (canvas)                       │
│                  │  invoke(command)        ▲  events                 │
│                  ▼                         │                         │
│  Rust backend                                                        │
│    audio engine ── decoder (symphonia) ── output (cpal)              │
│    library      ── scanner (walkdir) ── tags/covers (lofty)          │
│    database     ── SQLite (rusqlite)                                 │
└──────────────────────────────────────────────────────────────────────┘
```

Tauri renders the UI in the operating system's webview instead of shipping Chromium, which keeps memory usage and bundle size low.

## Key decisions

### Audio playback happens in Rust

The system webviews differ in which codecs `<audio>` supports (OGG and FLAC are unreliable in WebKit). Decoding and output therefore live in the backend:

- **symphonia** decodes MP3, FLAC, OGG/Vorbis and WAV in pure Rust.
- **cpal** writes samples to the audio device.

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

## Platform notes

- **macOS:** overlay title bar with the traffic lights inside the sidebar; drag regions via `data-tauri-drag-region`.
- **Windows:** native title bar; WebView2 is preinstalled on Windows 10/11.
- **Linux:** WebKitGTK; not actively tested.
