export const USERS = [
    { id: 'u1', username: 'ivan', password: 'operator', role: 'operator', displayName: 'Иван Иванов' },
    { id: 'u2', username: 'stepan', password: 'engineer', role: 'engineer', displayName: 'Степан Федоров' },
    { id: 'u3', username: 'guest', password: 'viewer', role: 'viewer', displayName: 'Гость' },
    { id: 'u4', username: 'anna', password: 'disp', role: 'dispatcher', displayName: 'Анна Смирнова' },
];

export const ROLE_PERMISSIONS = {
    viewer: [],
    dispatcher: ['alarms:ack'],
    operator: ['control:operate', 'alarms:ack'],
    engineer: ['control:operate', 'alarms:ack', 'settings:configure'],
};

export function findUser(username, password) {
    return USERS.find(u => u.username === username && u.password === password) ?? null;
}

export function getPermissionsByRole(role) {
    return ROLE_PERMISSIONS[role] ?? [];
}

export function hasPermission(role, permission) {
    return getPermissionsByRole(role).includes(permission);
}
