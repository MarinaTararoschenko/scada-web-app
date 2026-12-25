export type UserRole = 'viewer' | 'dispatcher' | 'operator' | 'engineer';

export type ScadaPermission =
    | 'control:operate'
    | 'alarms:ack'
    | 'settings:configure';

export const ROLE_LABELS: Record<UserRole, string> = {
    viewer: 'Наблюдатель',
    dispatcher: 'Диспетчер',
    operator: 'Оператор',
    engineer: 'Инженер',
};
