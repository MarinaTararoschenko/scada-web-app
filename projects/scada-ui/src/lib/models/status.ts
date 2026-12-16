export const ScadaStatus = {
    Normal: 'normal',
    Warning: 'warning',
    Critical: 'critical',
    Disconnected: 'disconnected',
} as const;

export type ScadaStatus = typeof ScadaStatus[keyof typeof ScadaStatus];
