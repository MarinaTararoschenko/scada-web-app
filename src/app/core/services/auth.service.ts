import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { SCADA_CONFIG } from '@core/tokens/scada-config.token';
import { UserRole, ScadaPermission } from '@core/models/user.model';

interface LoginResponse {
    accessToken: string;
    refreshToken: string;
    role: UserRole;
    displayName: string;
    permissions: ScadaPermission[];
}

interface RefreshResponse {
    accessToken: string;
    role: UserRole;
    permissions: ScadaPermission[];
}

const STORAGE_KEY = 'scada_auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private http = inject(HttpClient);
    private config = inject(SCADA_CONFIG);

    private _accessToken = signal<string | null>(null);
    private _refreshToken = signal<string | null>(null);
    private _role = signal<UserRole | null>(null);
    private _displayName = signal<string | null>(null);
    private _permissions = signal<ScadaPermission[]>([]);

    public readonly accessToken = this._accessToken.asReadonly();
    public readonly role = this._role.asReadonly();
    public readonly displayName = this._displayName.asReadonly();
    public readonly permissions = this._permissions.asReadonly();
    public readonly isAuthenticated = computed(() => this._accessToken() !== null);

    constructor() {
        this.restoreSession();
    }

    public login(username: string, password: string): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.config.apiUrl}/api/auth/login`, { username, password })
            .pipe(tap(res => this.saveSession(res)));
    }

    public refresh(): Observable<RefreshResponse> {
        return this.http.post<RefreshResponse>(`${this.config.apiUrl}/api/auth/refresh`, {
            refreshToken: this._refreshToken(),
        }).pipe(tap(res => {
            this._accessToken.set(res.accessToken);
            this._role.set(res.role);
            this._permissions.set(res.permissions);
            this.persist();
        }));
    }

    public logout(): void {
        const refreshToken = this._refreshToken();
        if (refreshToken) {
            this.http.post(`${this.config.apiUrl}/api/auth/logout`, { refreshToken }).subscribe();
        }
        this.clearSession();
    }

    private saveSession(res: LoginResponse): void {
        this._accessToken.set(res.accessToken);
        this._refreshToken.set(res.refreshToken);
        this._role.set(res.role);
        this._displayName.set(res.displayName);
        this._permissions.set(res.permissions);
        this.persist();
    }

    private persist(): void {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            accessToken: this._accessToken(),
            refreshToken: this._refreshToken(),
            role: this._role(),
            displayName: this._displayName(),
            permissions: this._permissions(),
        }));
    }

    private restoreSession(): void {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        try {
            const data = JSON.parse(raw);
            this._accessToken.set(data.accessToken ?? null);
            this._refreshToken.set(data.refreshToken ?? null);
            this._role.set(data.role ?? null);
            this._displayName.set(data.displayName ?? null);
            this._permissions.set(data.permissions ?? []);
        } catch {
            localStorage.removeItem(STORAGE_KEY);
        }
    }

    private clearSession(): void {
        this._accessToken.set(null);
        this._refreshToken.set(null);
        this._role.set(null);
        this._displayName.set(null);
        this._permissions.set([]);
        localStorage.removeItem(STORAGE_KEY);
    }
}
