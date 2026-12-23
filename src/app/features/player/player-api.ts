import { Injectable } from '@angular/core';
import { invoke } from '@tauri-apps/api/core';
import { listen, type UnlistenFn } from '@tauri-apps/api/event';

export type PlayerStatus = 'idle' | 'playing' | 'paused' | 'ended';

export interface Track {
    path: string;
    title: string;
    durationSecs: number | null;
}

export interface PlayerState {
    status: PlayerStatus;
    track: Track | null;
    positionSecs: number;
    volume: number;
}

@Injectable({ providedIn: 'root' })
export class PlayerApi {
    getState(): Promise<PlayerState> {
        return invoke('player_state');
    }

    load(path: string): Promise<void> {
        return invoke('player_load', { path });
    }

    play(): Promise<void> {
        return invoke('player_play');
    }

    pause(): Promise<void> {
        return invoke('player_pause');
    }

    seek(positionSecs: number): Promise<void> {
        return invoke('player_seek', { positionSecs });
    }

    setVolume(volume: number): Promise<void> {
        return invoke('player_set_volume', { volume });
    }

    onStateChange(handler: (state: PlayerState) => void): Promise<UnlistenFn> {
        return listen<PlayerState>('player:state', (event) => handler(event.payload));
    }
}
