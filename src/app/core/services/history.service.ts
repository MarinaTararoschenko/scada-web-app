import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SCADA_CONFIG } from '@core/tokens/scada-config.token';
import { HistoryResponse } from '@models/history.model';

@Injectable({ providedIn: 'root' })
export class HistoryService {
    private http = inject(HttpClient);
    private config = inject(SCADA_CONFIG);

    public getHistory(tagIds: string[], from: number, to: number): Observable<HistoryResponse> {
        const params = new HttpParams()
            .set('tagIds', tagIds.join(','))
            .set('from', from)
            .set('to', to);
        return this.http.get<HistoryResponse>(`${this.config.apiUrl}/api/history`, { params });
    }
}
