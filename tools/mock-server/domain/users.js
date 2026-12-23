export const USERS = [
    { id: 'u1', username: 'Иван', password: 'operator', role: 'operator', displayName: 'Оператор' },
    { id: 'u2', username: 'Степан', password: 'engineer', role: 'engineer', displayName: 'Инженер' },
    { id: 'u3', username: 'Гость',   password: 'viewer',   role: 'viewer',   displayName: 'Наблюдатель' },
];

export const COMMAND_ROLES = {
    fault: ['operator', 'engineer'],
    reset: ['operator', 'engineer'],
};

export function findUser(username, password) {
    return USERS.find(u => u.username === username && u.password === password) ?? null;
}
