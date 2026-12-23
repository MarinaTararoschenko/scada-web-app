import { jitter, getQuality } from './telemetry.js';
import { getAssetIds } from './asset-registry.js';
import { pushHistory } from '../storage/history.js';

// Nominal values for a transformer. All transformers share the same type,
// so the base is the same; jitter on each tick makes the readings differ
// like real sensors would.
export const STATES = [
    { name: 'NORMAL',        current: 210, voltage: 10.30 },
    { name: 'OVERLOAD',      current: 220, voltage: 10.30 },
    { name: 'SHORT_CIRCUIT', current: 310, voltage: 9.80  },
    { name: 'UNDERVOLTAGE',  current: 210, voltage: 9.90  },
    { name: 'OVERVOLTAGE',   current: 210, voltage: 10.70 },
];

const assetStates = new Map(); // assetId -> { stateIndex }

export function initSimulation() {
    assetStates.clear();
    for (const id of getAssetIds()) {
        assetStates.set(id, { stateIndex: 0 });
    }
}

export function getAssetStates() {
    return assetStates;
}

export function setAssetState(assetId, stateIndex) {
    const state = assetStates.get(assetId);
    if (!state) return false;
    state.stateIndex = stateIndex;
    return true;
}

// Builds one telemetry packet for all assets at the given timestamp.
// Also writes the same points into the history buffer so trends have data.
export function buildTelemetryPackage(now) {
    const tagsPackage = [];
    for (const [assetId, state] of assetStates.entries()) {
        const stateDef = STATES[state.stateIndex];
        tagsPackage.push(
            { id: `${assetId}_AMP`,  value: jitter(stateDef.current),  quality: getQuality(), timestamp: now },
            { id: `${assetId}_VOLT`, value: jitter(stateDef.voltage),  quality: getQuality(), timestamp: now },
        );
    }
    for (const tag of tagsPackage) {
        pushHistory(tag.id, { value: tag.value, quality: tag.quality, timestamp: tag.timestamp });
    }
    return tagsPackage;
}
