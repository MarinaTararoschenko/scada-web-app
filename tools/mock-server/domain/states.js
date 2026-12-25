export const NORMAL_STATE = { code: 'NORMAL', label: 'Норма', current: 210, voltage: 10.30 };

export const ASSET_STATES = [
    { code: 'OVERLOAD',      label: 'Перегруз',       current: 220, voltage: 10.30 },
    { code: 'SHORT_CIRCUIT', label: 'КЗ',             current: 310, voltage: 9.80  },
    { code: 'UNDERVOLTAGE',  label: 'Недонапряжение', current: 210, voltage: 9.90  },
    { code: 'OVERVOLTAGE',   label: 'Перенапряжение', current: 210, voltage: 10.70 },
];

const ALL_STATES = [NORMAL_STATE, ...ASSET_STATES];

export function findStateByCode(code) {
    return ALL_STATES.find(s => s.code === code) ?? null;
}
