[English](api.md) | [Русский](api.ru.md)

# API и WebSocket

## Аутентификация

- `POST /api/auth/login` → `{ accessToken, refreshToken, role, displayName, permissions }`
- `POST /api/auth/refresh` → новый `accessToken`
- `POST /api/auth/logout` → инвалидация `refreshToken`
- `accessToken` — JWT (HS256), TTL 24 ч; `refreshToken` — opaque, TTL 24 ч, хранится in-memory.
- В проде: `refreshToken` — `httpOnly` cookie, `accessToken` — в памяти.

## Роли и права

| Роль | Квитирование алармов | Управление | Настройки | Просмотр |
|---|---|---|---|---|
| `viewer` | — | — | — | ✅ |
| `dispatcher` | ✅ | — | — | ✅ |
| `operator` | ✅ | ✅ | — | ✅ |
| `engineer` | ✅ | ✅ | ✅ | ✅ |

## REST API

| Метод | Путь | Право | Назначение |
|---|---|---|---|
| `POST` | `/api/auth/login` | — | Логин |
| `POST` | `/api/auth/refresh` | — | Обновление токена |
| `POST` | `/api/auth/logout` | any | Выход |
| `GET` | `/api/assets` | any | Метаданные ассетов |
| `GET` | `/api/tags` | any | Словарь тегов (id, assetId, unit, kind) |
| `GET` | `/api/states` | any | Справочник состояний |
| `GET` | `/api/history?tagIds=&from=&to=` | any | История тегов для трендов |
| `GET` | `/api/alarms` | any | Текущие аварии |
| `GET` | `/api/alarms/history?from=&to=&assetId=` | any | Журнал аварий |
| `POST` | `/api/alarms/ack` | `alarms:ack` | Квитирование |
| `POST` | `/api/commands/fault` | `control:operate` | Симуляция аварии |
| `POST` | `/api/commands/reset` | `control:operate` | Сброс состояний |

## WebSocket

- Подключение: `ws://localhost:8081?token=<accessToken>`
- При невалидном токене — закрытие с кодом `4401`.
- **Handshake** (аналог Sparkplug B NBIRTH): `{ type: 'handshake', assets, tags }`
- **Stream:** 100 пакетов/сек, массив тегов `{ id, value, quality, timestamp }`
- **Аварии:** `{ type: 'alarms', alarms }` — снапшот при подключении и при изменениях.
- **Команды (duplex):** `{ "type": "command", "action": "fault", "assetId": "TR_01", "state": "SHORT_CIRCUIT" }`
  Ответ: `{ type: 'command_result', action, ok, error? }`

## История и журнал аварий

- История тегов: in-memory ring buffer, запись 10 Гц, ~6000 точек на тег (≈10 минут).
- Журнал аварий: ring buffer (1000 записей) с `triggeredAt` / `ackedAt` / `resetAt`.
