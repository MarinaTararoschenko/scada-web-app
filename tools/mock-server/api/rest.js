import { findUser, getPermissionsByRole, hasPermission } from '../domain/users.js';
import { createSession, getSession, deleteSession } from '../storage/sessions.js';
import { issueAccessToken, verifyAccessToken } from '../domain/auth.js';
import { getAssets, getTags } from '../domain/asset-registry.js';
import { ASSET_STATES } from '../domain/states.js';
import { getHistory } from '../storage/history.js';
import { setAssetState, getAssetStates } from '../domain/simulation.js';

function sendJsonResponse(res, status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
}

function getBearerToken(req) {
    const header = req.headers['authorization'] ?? '';
    return header.startsWith('Bearer ') ? header.slice(7) : null;
}

function authenticate(req) {
    const token = getBearerToken(req);
    return verifyAccessToken(token);
}

function handleLogin(ctx) {
    const { username, password } = ctx.body ?? {};
    const user = findUser(username, password);
    if (!user) return sendJsonResponse(ctx.res, 401, { error: 'Invalid credentials' });

    const accessToken = issueAccessToken(user);
    const refreshToken = createSession(user.id, user.role);
    return sendJsonResponse(ctx.res, 200, {
        accessToken,
        refreshToken,
        role: user.role,
        displayName: user.displayName,
        permissions: getPermissionsByRole(user.role),
    });
}

function handleRefresh(ctx) {
    const { refreshToken } = ctx.body ?? {};
    const session = getSession(refreshToken);
    if (!session) return sendJsonResponse(ctx.res, 401, { error: 'Invalid refresh token' });

    const user = { id: session.userId, username: session.userId, role: session.role };
    return sendJsonResponse(ctx.res, 200, {
        accessToken: issueAccessToken(user),
        role: session.role,
        permissions: getPermissionsByRole(session.role),
    });
}

function handleLogout(ctx) {
    const { refreshToken } = ctx.body ?? {};
    if (refreshToken) deleteSession(refreshToken);
    return sendJsonResponse(ctx.res, 200, { ok: true });
}

function handleListAssets(ctx) {
    return sendJsonResponse(ctx.res, 200, getAssets().map(a => ({
        id: a.id,
        type: a.type,
        displayName: a.displayName,
    })));
}

function handleListTags(ctx) {
    return sendJsonResponse(ctx.res, 200, getTags());
}

function handleListStates(ctx) {
    return sendJsonResponse(ctx.res, 200, ASSET_STATES.map(s => ({
        code: s.code,
        label: s.label,
    })));
}

function handleGetHistory(ctx) {
    const tagId = ctx.url.searchParams.get('tagId');
    const from = Number(ctx.url.searchParams.get('from') ?? 0);
    const to = Number(ctx.url.searchParams.get('to') ?? Date.now());
    if (!tagId) return sendJsonResponse(ctx.res, 400, { error: 'tagId is required' });
    return sendJsonResponse(ctx.res, 200, { tagId, points: getHistory(tagId, from, to) });
}

function handleSimulateFault(ctx) {
    if (!hasPermission(ctx.payload.role, 'control:operate')) {
        return sendJsonResponse(ctx.res, 403, { error: 'Forbidden' });
    }
    const { assetId, state } = ctx.body ?? {};
    const ok = setAssetState(assetId, state);
    return ok
        ? sendJsonResponse(ctx.res, 200, { ok: true })
        : sendJsonResponse(ctx.res, 400, { error: 'Unknown asset or state' });
}

function handleResetStates(ctx) {
    if (!hasPermission(ctx.payload.role, 'control:operate')) {
        return sendJsonResponse(ctx.res, 403, { error: 'Forbidden' });
    }
    for (const id of getAssetStates().keys()) setAssetState(id, 'NORMAL');
    return sendJsonResponse(ctx.res, 200, { ok: true });
}

const PUBLIC_ROUTES = [
    { method: 'POST', path: '/api/auth/login',   handler: handleLogin },
    { method: 'POST', path: '/api/auth/refresh', handler: handleRefresh },
];

const PROTECTED_ROUTES = [
    { method: 'POST', path: '/api/auth/logout',    handler: handleLogout },
    { method: 'GET',  path: '/api/assets',         handler: handleListAssets },
    { method: 'GET',  path: '/api/tags',           handler: handleListTags },
    { method: 'GET',  path: '/api/states',         handler: handleListStates },
    { method: 'GET',  path: '/api/history',        handler: handleGetHistory },
    { method: 'POST', path: '/api/commands/fault', handler: handleSimulateFault },
    { method: 'POST', path: '/api/commands/reset', handler: handleResetStates },
];

export function handleRestRequest(req, res, body) {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const method = req.method;

    const publicRoute = PUBLIC_ROUTES.find(r => r.method === method && r.path === url.pathname);
    if (publicRoute) {
        return publicRoute.handler({ req, res, body, url });
    }

    const payload = authenticate(req);
    if (!payload) return sendJsonResponse(res, 401, { error: 'Unauthorized' });

    const protectedRoute = PROTECTED_ROUTES.find(r => r.method === method && r.path === url.pathname);
    if (protectedRoute) {
        return protectedRoute.handler({ req, res, body, payload, url });
    }

    return sendJsonResponse(res, 404, { error: 'Not found' });
}
