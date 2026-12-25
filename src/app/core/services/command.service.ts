import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SCADA_CONFIG } from '@core/tokens/scada-config.token';

export interface AssetStateDef {
    code: string;
    label: string;
}

@Injectable({ providedIn: 'root' })
export class CommandService {
    private http = inject(HttpClient);
    private config = inject(SCADA_CONFIG);

    /**
     * Loads the asset states dictionary (codes + labels) from the server.
     */
    public getStates(): Observable<AssetStateDef[]> {
        return this.http.get<AssetStateDef[]>(`${this.config.apiUrl}/api/states`);
    }

    /**
     * Sets a specific state on an asset (e.g. OVERLOAD, SHORT_CIRCUIT).
     */
    public simulateFault(assetId: string, state: string): Observable<{ ok: boolean }> {
        return this.http.post<{ ok: boolean }>(`${this.config.apiUrl}/api/commands/fault`, {
            assetId,
            state,
        });
    }

    /**
     * Resets all assets back to NORMAL.
     */
    public resetAll(): Observable<{ ok: boolean }> {
        return this.http.post<{ ok: boolean }>(`${this.config.apiUrl}/api/commands/reset`, {});
    }
}
