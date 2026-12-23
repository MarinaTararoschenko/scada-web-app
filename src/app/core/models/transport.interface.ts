import { Observable } from "rxjs";

export interface ITransport {
    readonly messages$: Observable<string>;
    readonly connectionStatus$: Observable<'connected' | 'disconnected'>;
    readonly unauthorized$: Observable<void>;

    connect(token?: string): void;
    disconnect(): void;
}
