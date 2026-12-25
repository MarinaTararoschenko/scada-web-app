import { getAssetIds } from './asset-registry.js';

// Alarm rules per asset. Each rule is evaluated against one tag with hysteresis:
// triggerCondition opens the alarm, resetCondition closes it (prevents flickering).
const RULES_TEMPLATE = [
    {
        id: 'sc',
        tagSuffix: 'AMP',
        message: (assetName) => `КЗ (${assetName})`,
        severity: 'critical',
        trigger: (v) => v >= 300,
        reset: (v) => v < 295,
    },
    {
        id: 'overload',
        tagSuffix: 'AMP',
        message: (assetName) => `Перегруз (${assetName})`,
        severity: 'warning',
        trigger: (v) => v > 212 && v < 300,
        reset: (v) => v <= 210 || v >= 300,
    },
    {
        id: 'overvoltage',
        tagSuffix: 'VOLT',
        message: (assetName) => `Перенапряжение (${assetName})`,
        severity: 'critical',
        trigger: (v) => v > 10.6,
        reset: (v) => v <= 10.55,
    },
    {
        id: 'undervoltage',
        tagSuffix: 'VOLT',
        message: (assetName) => `Недонапряжение (${assetName})`,
        severity: 'warning',
        trigger: (v) => v > 0 && v < 10.0,
        reset: (v) => v >= 10.05,
    },
];

let rules = [];

export function initAlarmRules() {
    rules = [];

    for (const assetId of getAssetIds()) {
        for (const tpl of RULES_TEMPLATE) {
            rules.push({
                id: tpl.id,
                assetId,
                tagId: `${assetId}_${tpl.tagSuffix}`,
                severity: tpl.severity,
                message: tpl.message(assetId),
                triggerCondition: (tag) => tag.quality === 'good' && tpl.trigger(tag.value),
                resetCondition: (tag) => tag.quality === 'good' && tpl.reset(tag.value),
            });
        }
    }

    return rules;
}

export function getAlarmRules() {
    return rules;
}
