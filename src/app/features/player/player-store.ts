import { computed, inject, Injectable, signal } from '@angular/core';
import { open } from '@tauri-apps/plugin-dialog';

import { type AppError, toAppError } from '@/shared/errors/app-error';

import { PlayerApi, type PlayerState } from './player-api';

const SUPPORTED_EXTENSIONS = ['mp3', 'flac', 'ogg', 'wav'];

const INITIAL_STATE: PlayerState = {
    status: 'idle',
    track: null,
    positionSecs: 0,
    volume: 0.8,
};

@Injectable({ providedIn: 'root' })
export class PlayerStore {
    private readonly api = inject(PlayerApi);

    private readonly state = signal(INITIAL_STATE);
    private readonly lastError = signal<AppError | null>(null);

    readonly track = computed(() => this.state().track);
    readonly isPlaying = computed(() => this.state().status === 'playing');
    readonly position = computed(() => this.state().positionSecs);
    readonly duration = computed(() => this.state().track?.durationSecs ?? 0);
    readonly volume = computed(() => this.state().volume);
    readonly error = this.lastError.asReadonly();

    constructor() {
        this.api.onStateChange((state) => this.state.set(state));
        this.run(async () => this.state.set(await this.api.getState()));
    }

    openFile(): Promise<void> {
        return this.run(async () => {
            const path = await open({
                multiple: false,
                directory: false,
                filters: [{ name: 'Audio', extensions: SUPPORTED_EXTENSIONS }],
            });
            if (path) {
                await this.api.load(path);
            }
        });
    }

    togglePlayback(): Promise<void> {
        return this.run(() => (this.isPlaying() ? this.api.pause() : this.api.play()));
    }

    seek(positionSecs: number): Promise<void> {
        return this.run(() => this.api.seek(positionSecs));
    }

    setVolume(volume: number): Promise<void> {
        return this.run(() => this.api.setVolume(volume));
    }

    private async run(action: () => Promise<void>): Promise<void> {
        try {
            this.lastError.set(null);
            await action();
        } catch (error) {
            this.lastError.set(toAppError(error));
        }
    }
}
