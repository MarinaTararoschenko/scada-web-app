export const ScadaStatus = {
    Normal: 'normal',
    Warning: 'warning',
    Critical: 'critical',
    Disconnected: 'disconnected',
} as const;

export type ScadaStatus = typeof ScadaStatus[keyof typeof ScadaStatus];

export const ScadaState = {
    Connected: 'connected',
    Disconnected: 'disconnected',
}

export type ScadaState = typeof ScadaState[keyof typeof ScadaState];
