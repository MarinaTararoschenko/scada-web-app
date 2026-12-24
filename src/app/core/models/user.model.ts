export type UserRole = 'viewer' | 'operator' | 'engineer';

export const ROLE_LABELS: Record<UserRole, string> = {
    viewer: 'Наблюдатель',
    operator: 'Оператор',
    engineer: 'Инженер',
};
