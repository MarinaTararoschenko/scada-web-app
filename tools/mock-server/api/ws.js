import { WebSocketServer } from 'ws';
import { verifyAccessToken } from '../domain/auth.js';
import { hasPermission } from '../domain/users.js';
import { getAssets, getTags } from '../domain/asset-registry.js';
import { buildTelemetryPackage, setAssetState, getAssetStates } from '../domain/simulation.js';
import { getAlarms, onAlarmsChanged } from '../domain/alarm-engine.js';

function sendHandshake(ws) {
    const assets = getAssets().map(a => ({ id: a.id, type: a.type, displayName: a.displayName }));
    const tags = getTags().map(t => ({ id: t.id, assetId: t.assetId, unit: t.unit, kind: t.kind }));
    ws.send(JSON.stringify({ type: 'handshake', assets, tags }));
}

function handleCommand(ws, msg, payload) {
    const { action, assetId, state } = msg;

    if (action === 'fault') {
        if (!hasPermission(payload.role, 'control:operate')) {
            ws.send(JSON.stringify({ type: 'command_result', action, ok: false, error: 'Forbidden' }));
            return;
        }

        const ok = setAssetState(assetId, state);
        ws.send(JSON.stringify({ type: 'command_result', action, ok }));
        return;
    }

    if (action === 'reset') {
        if (!hasPermission(payload.role, 'control:operate')) {
            ws.send(JSON.stringify({ type: 'command_result', action, ok: false, error: 'Forbidden' }));
            return;
        }

        for (const id of getAssetStates().keys()) {
            setAssetState(id, 'NORMAL');
        }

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

        ws.send(JSON.stringify({ type: 'alarms', alarms: getAlarms() }));

        const unsubscribeAlarms = onAlarmsChanged(alarms => {
            if (ws.readyState === ws.OPEN) {
                ws.send(JSON.stringify({ type: 'alarms', alarms }));
            }
        });

        const intervalId = setInterval(() => {
            if (ws.readyState !== ws.OPEN) return;
            ws.send(JSON.stringify(buildTelemetryPackage(Date.now())));
        }, 10);

        ws.on('message', (raw) => {
            try {
                const msg = JSON.parse(raw.toString());

                if (msg?.type === 'command') {
                    handleCommand(ws, msg, payload);
                }
            } catch (e) {
                console.error('WS message error:', e);
            }
        });

        ws.on('close', () => {
            console.log('❌ Client disconnected');
            clearInterval(intervalId);
            unsubscribeAlarms();
        });

        ws.on('error', (err) => {
            console.error('Socket error:', err);
            clearInterval(intervalId);
            unsubscribeAlarms();
        });
    });

    return wss;
}
