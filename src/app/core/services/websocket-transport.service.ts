import { Injectable, NgZone, OnDestroy, inject } from '@angular/core';
import { Subject, BehaviorSubject } from 'rxjs';
import { ITransport } from '@core/models/transport.interface';
import { SCADA_CONFIG } from '@core/tokens/scada-config.token';

@Injectable()
export class WebSocketTransport implements ITransport, OnDestroy {
    private zone = inject(NgZone);
    private config = inject(SCADA_CONFIG);

    private socket!: WebSocket;
    private isDestroyed = false;
    private reconnectTimer?: ReturnType<typeof setTimeout>;
    private reconnectAttempts = 0;

    private messagesSubject = new Subject<string>();
    private statusSubject = new BehaviorSubject<'connected' | 'disconnected'>('disconnected');
    private unauthorizedSubject = new Subject<void>();

    public messages$ = this.messagesSubject.asObservable();
    public connectionStatus$ = this.statusSubject.asObservable();
    public unauthorized$ = this.unauthorizedSubject.asObservable();

    public connect(token?: string): void {
        if (this.isDestroyed) return;
        if (!token) return;

        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = undefined;
        }
        if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
            return;
        }

        this.zone.runOutsideAngular(() => {
            const url = `${this.config.wsUrl}?token=${encodeURIComponent(token)}`;
            this.socket = new WebSocket(url);

            this.socket.onopen = () => {
                this.reconnectAttempts = 0;
                this.zone.run(() => this.statusSubject.next('connected'));
            };

            this.socket.onmessage = (event) => {
                this.messagesSubject.next(event.data);
            };

            this.socket.onerror = (event) => {
                console.error('[WS] error', event);
                this.socket.close();
            };

            this.socket.onclose = (event) => {
                this.zone.run(() => this.statusSubject.next('disconnected'));

                if (event.code === 4401) {
                    console.warn(`[WS] closed: code=${event.code} reason=${event.reason}`);
                    this.zone.run(() => this.unauthorizedSubject.next());
                    return;
                }

                console.warn(`[WS] closed: code=${event.code} reason=${event.reason}`);

                if (!this.isDestroyed) {
                    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
                    this.reconnectAttempts++;
                    this.reconnectTimer = setTimeout(() => this.connect(token), delay);
                }
            };
        });
    }

    public disconnect(): void {
        if (this.socket) this.socket.close();
    }

    ngOnDestroy(): void {
        this.isDestroyed = true;
        if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
        this.disconnect();
        this.messagesSubject.complete();
        this.statusSubject.complete();
        this.unauthorizedSubject.complete();
    }
}
