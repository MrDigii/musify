import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { PlayerBar } from './layout/player-bar/player-bar';
import { Sidebar } from './layout/sidebar/sidebar';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, Sidebar, PlayerBar],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'flex h-full flex-col' },
    templateUrl: './app.html',
})
export class App {}
