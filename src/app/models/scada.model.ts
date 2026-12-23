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
}

export interface AlarmRule {
    id: AlarmId;
    tagId: string;
    message: string;
    severity: AlarmSeverity;
    triggerCondition: (tag: ScadaTag) => boolean;
    resetCondition?: (tag: ScadaTag) => boolean;
}
