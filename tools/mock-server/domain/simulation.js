import { jitter, getQuality } from './telemetry.js';
import { getAssetIds } from './asset-registry.js';
import { pushHistory } from '../storage/history.js';
import { NORMAL_STATE, findStateByCode } from './states.js';
import { evaluateAlarms } from './alarm-engine.js';

const assetStates = new Map(); // assetId -> { state: code }

let lastHistoryAt = 0;

export function initSimulation() {
    assetStates.clear();

    for (const id of getAssetIds()) {
        assetStates.set(id, { state: NORMAL_STATE.code });
    }
}

export function getAssetStates() {
    return assetStates;
}

export function setAssetState(assetId, code) {
    const state = assetStates.get(assetId);
    if (!state) return false;
    if (!findStateByCode(code)) return false;

    state.state = code;
    return true;
}

/**
 * Builds one telemetry packet for all assets at the given timestamp.
 * Alarms are evaluated on every tick; history is written at 10 Hz for trends.
 */
export function buildTelemetryPackage(now) {
    const tagsPackage = [];

    for (const [assetId, state] of assetStates.entries()) {
        const stateDef = findStateByCode(state.state) ?? NORMAL_STATE;

        tagsPackage.push(
            { id: `${assetId}_AMP`, value: jitter(stateDef.current), quality: getQuality(), timestamp: now },
            { id: `${assetId}_VOLT`, value: jitter(stateDef.voltage), quality: getQuality(), timestamp: now },
        );
    }

    evaluateAlarms(tagsPackage, now);

    if (now - lastHistoryAt >= 100) {
        lastHistoryAt = now;

        for (const tag of tagsPackage) {
            pushHistory(tag.id, { value: tag.value, quality: tag.quality, timestamp: tag.timestamp });
        }
    }

    return tagsPackage;
}
