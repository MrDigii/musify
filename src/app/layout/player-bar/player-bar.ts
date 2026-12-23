import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import {
    lucideFolderOpen,
    lucideMusic,
    lucidePause,
    lucidePlay,
    lucideRepeat,
    lucideShuffle,
    lucideSkipBack,
    lucideSkipForward,
    lucideVolume1,
    lucideVolume2,
    lucideVolumeX,
} from '@ng-icons/lucide';

import { PlayerStore } from '@/features/player/player-store';
import { ZardButtonComponent } from '@/shared/components/button';
import { ZardSliderComponent } from '@/shared/components/slider';
import { ErrorMessagePipe } from '@/shared/errors/error-message-pipe';
import { DurationPipe } from '@/shared/pipes/duration-pipe';

@Component({
    selector: 'app-player-bar',
    imports: [NgIcon, ZardButtonComponent, ZardSliderComponent, DurationPipe, ErrorMessagePipe],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'grid h-20 shrink-0 grid-cols-[1fr_minmax(0,36rem)_1fr] items-center gap-6 border-t px-4',
        '(document:pointerup)': 'endSeekDrag()',
    },
    templateUrl: './player-bar.html',
})
export class PlayerBar {
    protected readonly player = inject(PlayerStore);

    protected readonly icons = {
        cover: lucideMusic,
        openFile: lucideFolderOpen,
        play: lucidePlay,
        pause: lucidePause,
        previous: lucideSkipBack,
        next: lucideSkipForward,
        shuffle: lucideShuffle,
        repeat: lucideRepeat,
    };

    /** Position under the thumb while dragging, so backend ticks don't make it jump back. */
    private readonly seekPreview = signal<number | null>(null);
    private isDraggingSeek = false;

    protected readonly displayedPosition = computed(() => this.seekPreview() ?? this.player.position());
    protected readonly positionValue = computed(() => [this.displayedPosition()]);
    protected readonly volumeValue = computed(() => [this.player.volume()]);

    protected readonly volumeIcon = computed(() => {
        const volume = this.player.volume();
        if (volume === 0) return lucideVolumeX;
        return volume < 0.5 ? lucideVolume1 : lucideVolume2;
    });

    protected startSeekDrag(): void {
        this.isDraggingSeek = true;
    }

    /** Called for pointer drags and keyboard input alike; only keyboard input seeks right away. */
    protected previewSeek([positionSecs]: number[]): void {
        this.seekPreview.set(positionSecs);
        if (!this.isDraggingSeek) {
            this.commitSeek();
        }
    }

    protected endSeekDrag(): void {
        if (!this.isDraggingSeek) return;
        this.isDraggingSeek = false;
        this.commitSeek();
    }

    protected changeVolume([volume]: number[]): void {
        this.player.setVolume(volume);
    }

    private async commitSeek(): Promise<void> {
        const positionSecs = this.seekPreview();
        if (positionSecs === null) return;

        await this.player.seek(positionSecs);
        this.seekPreview.set(null);
    }
}
