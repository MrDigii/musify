use std::sync::mpsc;
use std::thread;

use rodio::{DeviceSinkBuilder, Player};

use crate::error::{Error, Result};

/// Opens the default audio device and returns a player connected to it.
///
/// The device sink is not `Send` on every platform, so it lives on its own thread for the
/// lifetime of the app. Playback stops as soon as the sink is dropped.
pub fn connect_default_device() -> Result<Player> {
    let (sender, receiver) = mpsc::channel();

    thread::Builder::new()
        .name("audio-output".into())
        .spawn(move || {
            let sink = match DeviceSinkBuilder::open_default_sink() {
                Ok(sink) => sink,
                Err(error) => {
                    let _ = sender.send(Err(Error::AudioOutput(error.to_string())));
                    return;
                }
            };

            let _ = sender.send(Ok(Player::connect_new(sink.mixer())));

            loop {
                thread::park();
            }
        })?;

    receiver
        .recv()
        .map_err(|_| Error::AudioOutput("audio thread exited unexpectedly".into()))?
}
