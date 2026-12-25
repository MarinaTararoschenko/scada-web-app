export interface TrendPoint {
    timestamp: number;
    value: number;
}

export interface TrendSeries {
    name: string;
    unit: string;
    points: TrendPoint[];
}

export type TrendAlarmSeverity = 'warning' | 'critical';

export interface TrendAlarmMark {
    triggeredAt: number;
    resetAt?: number;
    label: string;
    severity: TrendAlarmSeverity;
}
