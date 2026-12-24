export const USERS = [
    { id: 'u1', username: 'ivan', password: 'operator', role: 'operator', displayName: 'Иван Иванов' },
    { id: 'u2', username: 'stepan', password: 'engineer', role: 'engineer', displayName: 'Степан Федоров' },
    { id: 'u3', username: 'guest', password: 'viewer', role: 'viewer', displayName: 'Гость' },
];

export const COMMAND_ROLES = {
    fault: ['operator', 'engineer'],
    reset: ['operator', 'engineer'],
};

export function findUser(username, password) {
    return USERS.find(u => u.username === username && u.password === password) ?? null;
}
