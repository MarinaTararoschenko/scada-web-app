import { Inject, Injectable, NgZone, OnDestroy } from '@angular/core';
import { Subject, BehaviorSubject } from 'rxjs';
import { ITransport } from '@core/models/transport.interface';
import { SCADA_URL } from '@core/tokens/scada-url.token';

@Injectable()
export class WebSocketTransport implements ITransport, OnDestroy {
    private socket!: WebSocket;
    private isDestroyed = false;
    private reconnectTimer?: ReturnType<typeof setTimeout>;
    private reconnectAttempts = 0;

    private messagesSubject = new Subject<string>();
    private statusSubject = new BehaviorSubject<'connected' | 'disconnected'>('disconnected');

    public messages$ = this.messagesSubject.asObservable();
    public connectionStatus$ = this.statusSubject.asObservable();

    constructor(private zone: NgZone, @Inject(SCADA_URL) private url: string) {
        this.connect();
    }

    public connect(): void {
        if (this.isDestroyed) return;

        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = undefined;
        }
        if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
            return;
        }

        this.zone.runOutsideAngular(() => {
            this.socket = new WebSocket(this.url);

            this.socket.onopen = () => {
                this.reconnectAttempts = 0;
                this.zone.run(() => this.statusSubject.next('connected'));
            };

            this.socket.onmessage = (event) => {
                 this.messagesSubject.next(event.data);
            };

            this.socket.onerror = () => {
                this.socket.close();
            };

            this.socket.onclose = () => {
                this.zone.run(() => this.statusSubject.next('disconnected'));
                if (!this.isDestroyed) {
                    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
                    this.reconnectAttempts++;
                    this.reconnectTimer = setTimeout(() => this.connect(), delay);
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
    }
}
