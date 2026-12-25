const MAX_LOG_ENTRIES = 1000;

const log = [];

export function pushAlarmLog(entry) {
    log.push(entry);
    if (log.length > MAX_LOG_ENTRIES) log.shift();
    return entry;
}

export function getAlarmLog(from, to, assetId) {
    return log.filter(e => {
        const overlaps = e.triggeredAt <= to && (e.resetAt === undefined || e.resetAt >= from);
        const assetMatch = !assetId || e.assetId === assetId;
        return overlaps && assetMatch;
    });
}
