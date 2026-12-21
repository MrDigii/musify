import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon } from '@ng-icons/core';

export interface NavItem {
    label: string;
    path: string;
    icon: string;
}

@Component({
    selector: 'app-nav-link',
    imports: [RouterLink, RouterLinkActive, NgIcon],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './nav-link.html',
})
export class NavLink {
    readonly item = input.required<NavItem>();
    readonly exact = input(false, { transform: booleanAttribute });
}
