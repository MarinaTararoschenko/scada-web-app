# API & WebSocket

## Authentication

- `POST /api/auth/login` → `{ accessToken, refreshToken, role, displayName, permissions }`
- `POST /api/auth/refresh` → new `accessToken`
- `POST /api/auth/logout` → invalidate `refreshToken`
- `accessToken` — JWT (HS256), TTL 24h; `refreshToken` — opaque, TTL 24h, stored in memory on the server.
- In production: `refreshToken` — `httpOnly` cookie only, `accessToken` — in memory.

## Roles & Permissions

| Role | Alarm ack | Control | Settings | View |
|---|---|---|---|---|
| `viewer` | — | — | — | ✅ |
| `dispatcher` | ✅ | — | — | ✅ |
| `operator` | ✅ | ✅ | — | ✅ |
| `engineer` | ✅ | ✅ | ✅ | ✅ |

## REST API

| Method | Path | Permission | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/login` | — | Login |
| `POST` | `/api/auth/refresh` | — | Refresh token |
| `POST` | `/api/auth/logout` | any | Logout |
| `GET` | `/api/assets` | any | Asset metadata |
| `GET` | `/api/tags` | any | Tag dictionary (id, assetId, unit, kind) |
| `GET` | `/api/states` | any | State dictionary |
| `GET` | `/api/history?tagIds=&from=&to=` | any | Tag history for trends |
| `GET` | `/api/alarms` | any | Current alarms |
| `GET` | `/api/alarms/history?from=&to=&assetId=` | any | Alarm log |
| `POST` | `/api/alarms/ack` | `alarms:ack` | Acknowledge alarm |
| `POST` | `/api/commands/fault` | `control:operate` | Simulate fault |
| `POST` | `/api/commands/reset` | `control:operate` | Reset states |

## WebSocket

- Connect: `ws://localhost:8081?token=<accessToken>`
- Invalid token → close with code `4401`.
- **Handshake** (Sparkplug B NBIRTH analog): `{ type: 'handshake', assets, tags }`
- **Stream:** 100 packets/sec, array of tags `{ id, value, quality, timestamp }`
- **Alarms:** `{ type: 'alarms', alarms }` — snapshot on connect and on changes.
- **Commands (duplex):** `{ "type": "command", "action": "fault", "assetId": "TR_01", "state": "SHORT_CIRCUIT" }`
  Response: `{ type: 'command_result', action, ok, error? }`

## History & Alarm Log

- Tag history: in-memory ring buffer, 10 Hz write rate, ~6000 points per tag (≈10 minutes).
- Alarm log: ring buffer (1000 entries) with `triggeredAt` / `ackedAt` / `resetAt`.
