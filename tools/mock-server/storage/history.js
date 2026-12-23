const MAX_POINTS_PER_TAG = 6000;

const buffers = new Map(); // tagId -> array of { value, quality, timestamp }

export function pushHistory(tagId, point) {
    let buf = buffers.get(tagId);
    if (!buf) {
        buf = [];
        buffers.set(tagId, buf);
    }
    buf.push(point);
    if (buf.length > MAX_POINTS_PER_TAG) {
        buf.shift();
    }
}

export function getHistory(tagId, from, to) {
    const buf = buffers.get(tagId) ?? [];
    return buf.filter(p => p.timestamp >= from && p.timestamp <= to);
}

export function getHistorySnapshot() {
    const result = {};
    for (const [tagId, buf] of buffers.entries()) {
        result[tagId] = buf;
    }
    return result;
}
