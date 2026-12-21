import { ScadaStatus } from '../models/status';

export function statusColor(status: ScadaStatus | undefined): string {
    switch (status) {
        case 'critical': return 'var(--ws-color-status-critical)';
        case 'warning': return 'var(--ws-color-status-warning)';
        case 'disconnected': return 'var(--ws-color-status-disconnected)';
        default: return 'var(--ws-color-status-normal)';
    }
}
