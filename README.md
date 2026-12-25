# High-Performance Web-SCADA (Angular + RxJS + Signals)

A prototype of an architectural core for web dispatching (Web-SCADA / IIoT). It demonstrates processing a high-frequency data stream (100 packets/sec) and rendering the UI without blocking the browser's main thread.

## ✨ Key Features

- **WebSocket outside Angular Zone:** using `NgZone.runOutsideAngular()` prevents global Change Detection from triggering on every incoming message.
- **Granular Signals:** instead of one monolithic store, a `Map<string, WritableSignal>` is used. Updating the `TR_01_AMP` tag recalculates only the components that depend on it.
- **Data Batching:** the high-frequency stream is buffered and flushed to the UI strictly every 100 ms (10 frames/sec).
- **Alarm Management:**
  - **Hysteresis:** separate conditions for triggering and resetting an alarm (prevents "flickering").
  - **Acknowledgment:** the operator must acknowledge the alarm. A passed but unacknowledged alarm remains on screen until acknowledged.
  - **Server-side processing:** alarms are evaluated on the server, and a log of triggers and acknowledgments is maintained.
- **Authorization & RBAC:** JWT authentication, roles (`viewer`, `dispatcher`, `operator`, `engineer`), permission separation for acknowledgment, control, and settings. The UI hides unavailable actions.
- **Historical Trends (Apache ECharts):** tag charts for the last 10 minutes with alarm marks.
- **SVG Mimic Diagram:** interactive substation diagram showing breaker and line states in real time.
- **ISA-101 Principles:** neutral — normal, yellow — warning, red — critical alarm.

## 🛠 Stack

- **Frontend:** Angular 19+ (Standalone Components, Signals, `input()`, `output()`, Routing, HttpClient).
- **Reactive:** RxJS 7+.
- **UI Library:** `scada-ui` (Storybook, CSS tokens).
- **Charts:** Apache ECharts.
- **Backend (Mock):** Node.js, `ws`, JWT (HS256).

## 🏃‍♂️ Quick Start

1. Install dependencies in the project root:

    pnpm install

2. Run the frontend and mock server with a single command:

    pnpm start

3. Open `http://localhost:4200` (redirects to `/login`).

## 📂 Project Structure

- `tools/mock-server` — Node.js server: REST API, WebSocket, JWT, dictionaries, tag history (10 Hz), alarm log.
- `src/app/services/scada-data.service.ts` — core logic (WebSocket, batching, signals, alarm aggregation).
- `src/app/core/` — auth and permission services (`AuthService`, `PermissionService`), history, commands, interceptor.
- `src/app/models/` — data models.
- `src/app/components/` — UI (alarm panel, instrument cards, SVG diagram, simulator).
- `src/app/features/` — pages (login, engineer console, trends).
- `projects/scada-ui` — UI library (dump components, SVG, `ws-trend-chart`).

## 📚 Documentation

- [API & WebSocket](docs/api.en.md)

## 📈 Roadmap

- [x] Core on Signals + RxJS (batching, hysteresis, acknowledgment).
- [x] UI: instrument cards, alarm panel, SVG mimic diagram.
- [x] Historical trend charts (Apache ECharts).
- [x] Authorization & RBAC (WebSocket open/close per session).
- [x] Server-side alarm processing and alarm log.
