use std::path::PathBuf;
use std::time::Duration;

use tauri::{AppHandle, State};

use super::playback::{Playback, PlayerState};
use super::ticker::emit_state;
use crate::error::Result;

#[tauri::command]
pub fn player_state(playback: State<'_, Playback>) -> PlayerState {
    playback.state()
}

#[tauri::command]
pub async fn player_load(path: PathBuf, playback: State<'_, Playback>, app: AppHandle) -> Result<()> {
    playback.load(&path)?;
    emit_state(&app);
    Ok(())
}

#[tauri::command]
pub async fn player_play(playback: State<'_, Playback>, app: AppHandle) -> Result<()> {
    playback.play()?;
    emit_state(&app);
    Ok(())
}

#[tauri::command]
pub async fn player_pause(playback: State<'_, Playback>, app: AppHandle) -> Result<()> {
    playback.pause();
    emit_state(&app);
    Ok(())
}

#[tauri::command]
pub async fn player_seek(position_secs: f64, playback: State<'_, Playback>, app: AppHandle) -> Result<()> {
    playback.seek(Duration::from_secs_f64(position_secs.max(0.0)))?;
    emit_state(&app);
    Ok(())
}

#[tauri::command]
pub async fn player_set_volume(volume: f32, playback: State<'_, Playback>, app: AppHandle) -> Result<()> {
    playback.set_volume(volume);
    emit_state(&app);
    Ok(())
}
