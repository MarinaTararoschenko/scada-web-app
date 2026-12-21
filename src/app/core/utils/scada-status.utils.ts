import { ScadaStatus } from 'scada-ui';
import { AlarmId } from '@models/scada.model';

export function ampStatus(alarms: ReadonlySet<AlarmId>, connected: boolean): ScadaStatus {
    if (!connected) return 'disconnected';
    if (alarms.has('sc')) return 'critical';
    if (alarms.has('overload')) return 'warning';
    return 'normal';
}

export function voltStatus(alarms: ReadonlySet<AlarmId>, connected: boolean): ScadaStatus {
    if (!connected) return 'disconnected';
    if (alarms.has('sc') || alarms.has('overvoltage')) return 'critical';
    if (alarms.has('undervoltage')) return 'warning';
    return 'normal';
}

export function transformerStatus(alarms: ReadonlySet<AlarmId>, connected: boolean): ScadaStatus {
    if (!connected) return 'disconnected';
    if (alarms.has('sc') || alarms.has('overvoltage')) return 'critical';
    if (alarms.has('overload') || alarms.has('undervoltage')) return 'warning';
    return 'normal';
}

export function alarmLabel(alarms: ReadonlySet<AlarmId>): string | undefined {
    if (alarms.has('sc')) return '🔴 КЗ';
    if (alarms.has('overload')) return '⚠️ ПЕРЕГРУЗ';
    if (alarms.has('overvoltage')) return '🔴 ПЕРЕНАПРЯЖЕНИЕ';
    if (alarms.has('undervoltage')) return '⚠️ НЕДОНАПРЯЖЕНИЕ';
    return undefined;
}

export function alarmStatus(alarms: ReadonlySet<AlarmId>): ScadaStatus | undefined {
    if (alarms.has('sc') || alarms.has('overvoltage')) return 'critical';
    if (alarms.has('overload') || alarms.has('undervoltage')) return 'warning';
    return undefined;
}
