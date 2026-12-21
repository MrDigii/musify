import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import {
    lucideAudioLines,
    lucideDisc3,
    lucideFolder,
    lucideLayoutDashboard,
    lucideListMusic,
    lucideMicVocal,
    lucideMusic,
    lucidePlus,
    lucideSettings,
} from '@ng-icons/lucide';

import { ZardButtonComponent } from '@/shared/components/button';

import { type NavItem, NavLink } from './nav-link';

@Component({
    selector: 'app-sidebar',
    imports: [NgIcon, NavLink, ZardButtonComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'flex flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border' },
    templateUrl: './sidebar.html',
})
export class Sidebar {
    protected readonly brandIcon = lucideAudioLines;
    protected readonly addIcon = lucidePlus;

    protected readonly overview: NavItem = { label: 'Übersicht', path: '/', icon: lucideLayoutDashboard };

    protected readonly library: NavItem[] = [
        { label: 'Titel', path: '/songs', icon: lucideMusic },
        { label: 'Alben', path: '/albums', icon: lucideDisc3 },
        { label: 'Künstler', path: '/artists', icon: lucideMicVocal },
        { label: 'Ordner', path: '/folders', icon: lucideFolder },
    ];

    protected readonly playlists: NavItem = { label: 'Alle Playlists', path: '/playlists', icon: lucideListMusic };

    protected readonly settings: NavItem = { label: 'Einstellungen', path: '/settings', icon: lucideSettings };
}
