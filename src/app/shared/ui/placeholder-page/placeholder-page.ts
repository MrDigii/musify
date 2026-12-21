import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

export interface PlaceholderPageData {
    heading: string;
    description: string;
    icon: string;
    phase: number;
}

@Component({
    selector: 'app-placeholder-page',
    imports: [NgIcon],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './placeholder-page.html',
})
export class PlaceholderPage {
    readonly heading = input.required<string>();
    readonly description = input.required<string>();
    readonly icon = input.required<string>();
    readonly phase = input.required<number>();
}
