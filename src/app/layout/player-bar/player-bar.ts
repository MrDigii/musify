import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import {
    lucideMusic,
    lucidePlay,
    lucideRepeat,
    lucideShuffle,
    lucideSkipBack,
    lucideSkipForward,
    lucideVolume2,
} from '@ng-icons/lucide';

import { ZardButtonComponent } from '@/shared/components/button';

@Component({
    selector: 'app-player-bar',
    imports: [NgIcon, ZardButtonComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'grid h-20 shrink-0 grid-cols-[1fr_minmax(0,36rem)_1fr] items-center gap-6 border-t px-4' },
    templateUrl: './player-bar.html',
})
export class PlayerBar {
    protected readonly icons = {
        cover: lucideMusic,
        play: lucidePlay,
        previous: lucideSkipBack,
        next: lucideSkipForward,
        shuffle: lucideShuffle,
        repeat: lucideRepeat,
        volume: lucideVolume2,
    };
}
