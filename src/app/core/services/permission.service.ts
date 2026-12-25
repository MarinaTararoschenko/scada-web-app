import { Injectable, computed, inject } from '@angular/core';
import { AuthService } from '@core/services/auth.service';
import { ScadaPermission } from '@core/models/user.model';

@Injectable({ providedIn: 'root' })
export class PermissionService {
    private auth = inject(AuthService);

    private readonly _permissions = computed(() =>
        new Set<ScadaPermission>(this.auth.permissions() ?? [])
    );

    public readonly canOperate = computed(() => this._permissions().has('control:operate'));
    public readonly canAckAlarms = computed(() => this._permissions().has('alarms:ack'));
    public readonly canConfigureSettings = computed(() => this._permissions().has('settings:configure'));

    public has(permission: ScadaPermission): boolean {
        return this._permissions().has(permission);
    }
}
