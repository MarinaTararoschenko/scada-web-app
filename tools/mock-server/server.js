import http from 'node:http';
import { handleRestRequest } from './api/rest.js';
import { createWsServer } from './api/ws.js';
import { initAssetRegistry } from './domain/asset-registry.js';
import { initAlarmRules } from './domain/alarm-rules.js';
import { initSimulation } from './domain/simulation.js';
import { cleanupExpiredSessions } from './storage/sessions.js';

const HTTP_PORT = 8082;
const WS_PORT = 8081;

initAssetRegistry();
initAlarmRules();
initSimulation();

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    let rawBody = '';
    req.on('data', chunk => { rawBody += chunk; });
    req.on('end', () => {
        let body = null;
        try { body = rawBody ? JSON.parse(rawBody) : null; } catch { /* ignore malformed body */ }
        try {
            handleRestRequest(req, res, body);
        } catch (e) {
            console.error('REST error:', e);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Internal error' }));
        }
    });
});

server.listen(HTTP_PORT, () => {
    console.log(`🏭 SCADA Mock Server (REST) started on http://localhost:${HTTP_PORT}`);
});

createWsServer(WS_PORT);

setInterval(cleanupExpiredSessions, 60_000);
