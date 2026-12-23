use std::thread;
use std::time::Duration;

use tauri::{AppHandle, Emitter, Manager};

use super::playback::{Playback, Status};

pub const STATE_EVENT: &str = "player:state";

const TICK_INTERVAL: Duration = Duration::from_millis(200);

pub fn emit_state(app: &AppHandle) {
    let state = app.state::<Playback>().state();
    let _ = app.emit(STATE_EVENT, state);
}

/// Pushes the playback position to the frontend while a track is playing and
/// reports when it ends on its own.
pub fn spawn_state_ticker(app: AppHandle) {
    thread::spawn(move || {
        let mut last_status = Status::Idle;

        loop {
            thread::sleep(TICK_INTERVAL);

            let status = app.state::<Playback>().state().status;
            if status == Status::Playing || status != last_status {
                emit_state(&app);
            }
            last_status = status;
        }
    });
}
