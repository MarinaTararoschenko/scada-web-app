import { randomUUID } from 'node:crypto';

const sessions = new Map(); // refreshToken -> { userId, role, expiresAt }

const REFRESH_TTL_MS = 24 * 60 * 60 * 1000;

export function createSession(userId, role) {
    const refreshToken = randomUUID();
    sessions.set(refreshToken, {
        userId,
        role,
        expiresAt: Date.now() + REFRESH_TTL_MS,
    });
    return refreshToken;
}

export function getSession(refreshToken) {
    const session = sessions.get(refreshToken);
    if (!session) return null;
    if (Date.now() > session.expiresAt) {
        sessions.delete(refreshToken);
        return null;
    }
    return session;
}

export function deleteSession(refreshToken) {
    sessions.delete(refreshToken);
}

export function cleanupExpiredSessions() {
    const now = Date.now();
    for (const [token, session] of sessions.entries()) {
        if (now > session.expiresAt) sessions.delete(token);
    }
}
