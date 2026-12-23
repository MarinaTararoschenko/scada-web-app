import { WebSocketServer } from 'ws';
import { verifyAccessToken } from '../domain/auth.js';
import { COMMAND_ROLES } from '../domain/users.js';
import { getAssets, getTags } from '../domain/asset-registry.js';
import { buildTelemetryPackage, setAssetState, getAssetStates } from '../domain/simulation.js';

function sendHandshake(ws) {
    const assets = getAssets().map(a => ({ id: a.id, type: a.type, displayName: a.displayName }));
    const tags = getTags().map(t => ({ id: t.id, assetId: t.assetId }));
    ws.send(JSON.stringify({ type: 'handshake', assets, tags }));
}

function handleCommand(ws, msg, payload) {
    const { action, assetId, stateIndex } = msg;

    if (action === 'fault') {
        if (!COMMAND_ROLES.fault.includes(payload.role)) {
            ws.send(JSON.stringify({ type: 'command_result', action, ok: false, error: 'Forbidden' }));
            return;
        }
        const ok = setAssetState(assetId, stateIndex);
        ws.send(JSON.stringify({ type: 'command_result', action, ok }));
        return;
    }

    if (action === 'reset') {
        if (!COMMAND_ROLES.reset.includes(payload.role)) {
            ws.send(JSON.stringify({ type: 'command_result', action, ok: false, error: 'Forbidden' }));
            return;
        }
        for (const id of getAssetStates().keys()) setAssetState(id, 0);
        ws.send(JSON.stringify({ type: 'command_result', action, ok: true }));
        return;
    }

    ws.send(JSON.stringify({ type: 'command_result', action, ok: false, error: 'Unknown action' }));
}

export function createWsServer(port) {
    const wss = new WebSocketServer({ port, maxPayload: 50 * 1024 });
    console.log(`🏭 SCADA Mock Server (WS) started on ws://localhost:${port}`);

    wss.on('connection', (ws, req) => {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const token = url.searchParams.get('token');
        const payload = verifyAccessToken(token);
        if (!payload) {
            ws.close(4401, 'Unauthorized');
            return;
        }
        console.log(`🔌 Client connected: ${payload.username} (${payload.role})`);

        sendHandshake(ws);

        const intervalId = setInterval(() => {
            if (ws.readyState !== ws.OPEN) return;
            ws.send(JSON.stringify(buildTelemetryPackage(Date.now())));
        }, 10);

        ws.on('message', (raw) => {
            try {
                const msg = JSON.parse(raw.toString());
                if (msg?.type === 'command') handleCommand(ws, msg, payload);
            } catch (e) {
                console.error('WS message error:', e);
            }
        });

        ws.on('close', () => {
            console.log('❌ Client disconnected');
            clearInterval(intervalId);
        });

        ws.on('error', (err) => {
            console.error('Socket error:', err);
            clearInterval(intervalId);
        });
    });

    return wss;
}
