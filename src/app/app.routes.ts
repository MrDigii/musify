import type { Route, Routes } from '@angular/router';
import {
    lucideDisc3,
    lucideFolder,
    lucideLayoutDashboard,
    lucideListMusic,
    lucideMicVocal,
    lucideMusic,
    lucideSettings,
} from '@ng-icons/lucide';

import type { PlaceholderPageData } from '@/shared/ui/placeholder-page/placeholder-page';

function placeholder(path: string, data: PlaceholderPageData): Route {
    return {
        path,
        loadComponent: () => import('@/shared/ui/placeholder-page/placeholder-page').then((m) => m.PlaceholderPage),
        data,
    };
}

export const routes: Routes = [
    placeholder('', {
        heading: 'Übersicht',
        description: 'Deine Hörgewohnheiten, zuletzt gespielt und Highlights aus der Bibliothek.',
        icon: lucideLayoutDashboard,
        phase: 8,
    }),
    placeholder('songs', {
        heading: 'Titel',
        description: 'Alle Titel deiner Bibliothek – sortier- und filterbar.',
        icon: lucideMusic,
        phase: 4,
    }),
    placeholder('albums', {
        heading: 'Alben',
        description: 'Deine Alben als Cover-Galerie.',
        icon: lucideDisc3,
        phase: 4,
    }),
    placeholder('artists', {
        heading: 'Künstler',
        description: 'Alle Künstler mit ihren Alben und Titeln.',
        icon: lucideMicVocal,
        phase: 4,
    }),
    placeholder('folders', {
        heading: 'Ordner',
        description: 'Deine Musik so, wie sie auf der Festplatte liegt.',
        icon: lucideFolder,
        phase: 4,
    }),
    placeholder('playlists', {
        heading: 'Playlists',
        description: 'Eigene Zusammenstellungen, schön in Szene gesetzt.',
        icon: lucideListMusic,
        phase: 6,
    }),
    placeholder('settings', {
        heading: 'Einstellungen',
        description: 'Musikordner verwalten und Musify an dich anpassen.',
        icon: lucideSettings,
        phase: 2,
    }),
    { path: '**', redirectTo: '' },
];
