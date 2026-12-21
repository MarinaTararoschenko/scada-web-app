import { AlarmRule, TagQuality } from './scada.model';

export const ALARM_RULES: AlarmRule[] = [
    // RULES FOR TR_01
    {
        id: 'sc',
        tagId: 'TR_01_AMP',
        message: 'КЗ (Т-1)',
        severity: 'critical',
        triggerCondition: (tag) => tag.quality === TagQuality.Good && tag.value >= 300,
        resetCondition: (tag) => tag.quality === TagQuality.Good && tag.value < 295
    },
    {
        id: 'overload',
        tagId: 'TR_01_AMP',
        message: 'Перегруз (Т-1)',
        severity: 'warning',
        triggerCondition: (tag) => tag.quality === TagQuality.Good && tag.value > 212 && tag.value < 300,
        resetCondition: (tag) => tag.quality === TagQuality.Good && (tag.value <= 210 || tag.value >= 300)
    },
    {
        id: 'overvoltage',
        tagId: 'TR_01_VOLT',
        message: 'Перенапряжение (Т-1)',
        severity: 'critical',
        triggerCondition: (tag) => tag.quality === TagQuality.Good && tag.value > 10.6,
        resetCondition: (tag) => tag.quality === TagQuality.Good && tag.value <= 10.55
    },
    {
        id: 'undervoltage',
        tagId: 'TR_01_VOLT',
        message: 'Недонапряжение (Т-1)',
        severity: 'warning',
        triggerCondition: (tag) => tag.quality === TagQuality.Good && tag.value > 0 && tag.value < 10.0,
        resetCondition: (tag) => tag.quality === TagQuality.Good && tag.value >= 10.05
    },

    // RULES FOR TR_02
    {
        id: 'sc',
        tagId: 'TR_02_AMP',
        message: 'КЗ (Т-2)',
        severity: 'critical',
        triggerCondition: (tag) => tag.quality === TagQuality.Good && tag.value >= 300,
        resetCondition: (tag) => tag.quality === TagQuality.Good && tag.value < 295
    },
    {
        id: 'overload',
        tagId: 'TR_02_AMP',
        message: 'Перегруз (Т-2)',
        severity: 'warning',
        triggerCondition: (tag) => tag.quality === TagQuality.Good && tag.value > 212 && tag.value < 300,
        resetCondition: (tag) => tag.quality === TagQuality.Good && (tag.value <= 210 || tag.value >= 300)
    },
    {
        id: 'overvoltage',
        tagId: 'TR_02_VOLT',
        message: 'Перенапряжение (Т-2)',
        severity: 'critical',
        triggerCondition: (tag) => tag.quality === TagQuality.Good && tag.value > 10.6,
        resetCondition: (tag) => tag.quality === TagQuality.Good && tag.value <= 10.55
    },
    {
        id: 'undervoltage',
        tagId: 'TR_02_VOLT',
        message: 'Недонапряжение (Т-2)',
        severity: 'warning',
        triggerCondition: (tag) => tag.quality === TagQuality.Good && tag.value > 0 && tag.value < 10.0,
        resetCondition: (tag) => tag.quality === TagQuality.Good && tag.value >= 10.05
    },

    // RULES FOR TR_03
    {
        id: 'sc',
        tagId: 'TR_03_AMP',
        message: 'КЗ (Т-3)',
        severity: 'critical',
        triggerCondition: (tag) => tag.quality === TagQuality.Good && tag.value >= 300,
        resetCondition: (tag) => tag.quality === TagQuality.Good && tag.value < 295
    },
    {
        id: 'overload',
        tagId: 'TR_03_AMP',
        message: 'Перегруз (Т-3)',
        severity: 'warning',
        triggerCondition: (tag) => tag.quality === TagQuality.Good && tag.value > 212 && tag.value < 300,
        resetCondition: (tag) => tag.quality === TagQuality.Good && (tag.value <= 210 || tag.value >= 300)
    },
    {
        id: 'overvoltage',
        tagId: 'TR_03_VOLT',
        message: 'Перенапряжение (Т-3)',
        severity: 'critical',
        triggerCondition: (tag) => tag.quality === TagQuality.Good && tag.value > 10.6,
        resetCondition: (tag) => tag.quality === TagQuality.Good && tag.value <= 10.55
    },
    {
        id: 'undervoltage',
        tagId: 'TR_03_VOLT',
        message: 'Недонапряжение (Т-3)',
        severity: 'warning',
        triggerCondition: (tag) => tag.quality === TagQuality.Good && tag.value > 0 && tag.value < 10.0,
        resetCondition: (tag) => tag.quality === TagQuality.Good && tag.value >= 10.05
    },
];
