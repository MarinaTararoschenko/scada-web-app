export const AlarmSeverity = {
    Critical: 'critical',
    Warning: 'warning',
} as const;

export type AlarmSeverity = typeof AlarmSeverity[keyof typeof AlarmSeverity];

export const TagQuality = {
    Good: 'good',
    Bad: 'bad',
} as const;

export type TagQuality = typeof TagQuality[keyof typeof TagQuality];

export interface ScadaAsset {
    id: string;
    type: string;
    displayName: string;
}

export interface ScadaTag {
    id: string;
    value: number;
    quality: TagQuality;
    timestamp: number;
}

export type AlarmId = 'sc' | 'overload' | 'overvoltage' | 'undervoltage';

export interface Alarm {
    id: AlarmId;
    assetId: string;
    message: string;
    severity: AlarmSeverity;
    isAcknowledged: boolean;
    isActive: boolean;
    triggeredAt: number;
    ackedAt: number | null;
    resetAt: number | null;
}

export interface AlarmHistoryEntry {
    id: AlarmId;
    assetId: string;
    message: string;
    severity: AlarmSeverity;
    triggeredAt: number;
    resetAt?: number;
    ackedAt?: number;
}

export const TagKind = {
    Analog: 'analog',
    Digital: 'digital',
} as const;

export type TagKind = typeof TagKind[keyof typeof TagKind];

export interface ScadaTagDef {
    id: string;
    assetId: string;
    unit: string;
    kind: TagKind;
}
