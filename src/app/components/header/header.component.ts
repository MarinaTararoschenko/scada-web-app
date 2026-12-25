import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '@core/services/auth.service';
import { ROLE_LABELS } from '@core/models/user.model';
import { ScadaDataService } from '@services/scada-data.service';
import { BadgeComponent, ButtonComponent, StateTagComponent } from 'scada-ui';

@Component({
    selector: 'app-header',
    standalone: true,
    imports: [BadgeComponent, ButtonComponent, StateTagComponent, RouterLink, RouterLinkActive],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './header.component.html',
    styleUrl: './header.component.scss'
})
export class HeaderComponent {
    private auth = inject(AuthService);
    private scada = inject(ScadaDataService);
    private router = inject(Router);

    public title = input.required<string>();
    public subtitle = input<string>();

    public connectionStatus = this.scada.connectionStatus;
    public displayName = this.auth.displayName;
    public role = this.auth.role;

    public roleLabel = computed(() => {
        const role = this.role();
        return role ? ROLE_LABELS[role] : '';
    });

    /**
     * Logs the user out and returns to the login page.
     */
    public logout(): void {
        this.auth.logout();
        this.router.navigate(['/login']);
    }
}
