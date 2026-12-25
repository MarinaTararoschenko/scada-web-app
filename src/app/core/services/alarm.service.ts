import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SCADA_CONFIG } from '@core/tokens/scada-config.token';
import { AlarmHistoryEntry, AlarmId } from '@models/scada.model';

@Injectable({ providedIn: 'root' })
export class AlarmService {
    private http = inject(HttpClient);
    private config = inject(SCADA_CONFIG);

    public acknowledge(id: AlarmId, assetId: string): Observable<{ ok: boolean }> {
        return this.http.post<{ ok: boolean }>(`${this.config.apiUrl}/api/alarms/ack`, { id, assetId });
    }

    public getHistory(from: number, to: number, assetId?: string): Observable<AlarmHistoryEntry[]> {
        const params: Record<string, string | number> = { from, to };
        if (assetId) params['assetId'] = assetId;
        return this.http.get<AlarmHistoryEntry[]>(`${this.config.apiUrl}/api/alarms/history`, { params });
    }
}
