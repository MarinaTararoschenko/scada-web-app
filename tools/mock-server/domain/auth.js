import { createHmac, timingSafeEqual } from 'node:crypto';

const SECRET = process.env.JWT_SECRET;
if (!SECRET) {
    throw new Error('JWT_SECRET environment variable is required');
}

const ACCESS_TTL_MS = 24 * 60 * 60 * 1000;

function base64url(input) {
    return Buffer.from(input).toString('base64url');
}

function sign(data) {
    return createHmac('sha256', SECRET).update(data).digest('base64url');
}

export function issueAccessToken(user) {
    const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = base64url(JSON.stringify({
        sub: user.id,
        username: user.username,
        role: user.role,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor((Date.now() + ACCESS_TTL_MS) / 1000),
    }));
    const signature = sign(`${header}.${payload}`);
    return `${header}.${payload}.${signature}`;
}

export function verifyAccessToken(token) {
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, payload, signature] = parts;
    const expected = sign(`${header}.${payload}`);
    const signatureBuf = Buffer.from(signature, 'base64url');
    const expectedBuf = Buffer.from(expected, 'base64url');
    if (signatureBuf.length !== expectedBuf.length || !timingSafeEqual(signatureBuf, expectedBuf)) {
        return null;
    }

    try {
        const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
        if (decoded.exp * 1000 < Date.now()) return null;
        return decoded;
    } catch {
        return null;
    }
}
