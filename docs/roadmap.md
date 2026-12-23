# Roadmap

Features are built incrementally, one phase at a time.

| Phase           | Scope                                                                                                                    | Status  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------ | ------- |
| 0. Foundation   | Node 24, zoneless Angular, dark theme, window config, app shell (sidebar, content, player bar), placeholder routes, docs | done    |
| 1. Audio engine | Play a single file in Rust: play/pause, seek, volume; position events to the player bar                                  | done    |
| 2. Library      | Add music folders, scan, read tags and covers, SQLite schema and migrations                                              | planned |
| 3. Localization | Translation library (Transloco), German and English, language setting, sync Zard locale                                  | planned |
| 4. Views        | Songs table (sort, filter, virtual scroll), album grid, artists, folder view                                             | planned |
| 5. Queue        | Queue, previous/next, shuffle, repeat, gapless playback                                                                  | planned |
| 6. Playlists    | Create and edit playlists, drag & drop, playlist covers; smart playlists later                                           | planned |
| 7. Visuals      | Color palettes from cover art, dynamic backgrounds, full-screen now playing, audio visualizer, mosaic playlist covers    | planned |
| 8. Dashboard    | Play history, top artists and albums, listening time                                                                     | planned |
| 9. Polish       | System media keys, keyboard shortcuts, settings, file watcher, Windows/macOS bundles                                     | planned |

## Supported formats

| Format     | Required |
| ---------- | -------- |
| MP3        | yes      |
| FLAC       | yes      |
| OGG/Vorbis | yes      |
| WAV        | yes      |
