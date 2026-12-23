import { Observable } from "rxjs";

export interface ITransport {
    readonly messages$: Observable<string>;
    readonly connectionStatus$: Observable<'connected' | 'disconnected'>;

    connect(token?: string): void;
    disconnect(): void;
}
