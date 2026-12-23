use std::fs::File;
use std::path::{Path, PathBuf};
use std::sync::{Mutex, MutexGuard, PoisonError};
use std::time::Duration;

use rodio::{Decoder, Float, Player, Source};
use serde::Serialize;

use super::output;
use crate::error::Result;

const DEFAULT_VOLUME: f32 = 0.8;

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Track {
    pub path: PathBuf,
    pub title: String,
    pub duration_secs: Option<f64>,
}

#[derive(Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Status {
    Idle,
    Playing,
    Paused,
    Ended,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PlayerState {
    pub status: Status,
    pub track: Option<Track>,
    pub position_secs: f64,
    pub volume: f32,
}

pub struct Playback {
    player: Player,
    track: Mutex<Option<Track>>,
    volume: Mutex<f32>,
}

impl Playback {
    pub fn new() -> Result<Self> {
        let player = output::connect_default_device()?;
        player.set_volume(to_amplitude(DEFAULT_VOLUME));

        Ok(Self {
            player,
            track: Mutex::new(None),
            volume: Mutex::new(DEFAULT_VOLUME),
        })
    }

    pub fn load(&self, path: &Path) -> Result<()> {
        self.queue_paused(path)?;
        self.player.play();
        Ok(())
    }

    pub fn play(&self) -> Result<()> {
        self.requeue_finished_track()?;
        self.player.play();
        Ok(())
    }

    pub fn pause(&self) {
        self.player.pause();
    }

    pub fn seek(&self, position: Duration) -> Result<()> {
        self.requeue_finished_track()?;
        self.player.try_seek(position)?;
        Ok(())
    }

    /// Once a track has played to the end, rodio's queue is empty and silently ignores seeks.
    /// Putting the track back (paused) makes it playable and seekable again.
    fn requeue_finished_track(&self) -> Result<()> {
        if !self.player.empty() {
            return Ok(());
        }
        let Some(path) = lock(&self.track).as_ref().map(|track| track.path.clone()) else {
            return Ok(());
        };
        self.queue_paused(&path)
    }

    fn queue_paused(&self, path: &Path) -> Result<()> {
        let source = Decoder::try_from(File::open(path)?)?;
        let track = Track {
            path: path.to_path_buf(),
            title: title_from_path(path),
            duration_secs: source.total_duration().map(|duration| duration.as_secs_f64()),
        };

        self.player.clear();
        self.player.append(source);
        *lock(&self.track) = Some(track);

        Ok(())
    }

    pub fn set_volume(&self, volume: f32) {
        let volume = volume.clamp(0.0, 1.0);
        self.player.set_volume(to_amplitude(volume));
        *lock(&self.volume) = volume;
    }

    pub fn state(&self) -> PlayerState {
        let track = lock(&self.track).clone();
        let status = match &track {
            None => Status::Idle,
            Some(_) if self.player.empty() => Status::Ended,
            Some(_) if self.player.is_paused() => Status::Paused,
            Some(_) => Status::Playing,
        };
        let position_secs = match (&track, status) {
            (Some(track), Status::Ended) => track.duration_secs.unwrap_or(0.0),
            _ => self.player.get_pos().as_secs_f64(),
        };

        PlayerState {
            status,
            track,
            position_secs,
            volume: *lock(&self.volume),
        }
    }
}

/// Loudness is perceived logarithmically; squaring makes the lower half of the slider usable.
fn to_amplitude(volume: f32) -> Float {
    Float::from(volume * volume)
}

fn title_from_path(path: &Path) -> String {
    path.file_stem()
        .map(|stem| stem.to_string_lossy().into_owned())
        .unwrap_or_default()
}

/// A poisoned mutex only means another thread panicked while holding it; the data is still valid.
fn lock<T>(mutex: &Mutex<T>) -> MutexGuard<'_, T> {
    mutex.lock().unwrap_or_else(PoisonError::into_inner)
}
