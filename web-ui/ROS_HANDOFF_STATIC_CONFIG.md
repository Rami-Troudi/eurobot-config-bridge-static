# Eurobot 2026 Static Pre-Match Config - ROS Integration Handoff

This document is a direct handoff for an AI agent working in:

- `/home/rami/Desktop/Github/EURO_ROS2`

It describes the frontend contract that is now fixed, and exactly how to integrate it into ROS2 strategy code.

---

## 1) Current frontend state (already implemented)

Project:

- `/home/rami/Desktop/Workspace/eurobot-config`

Mode:

- Static/manual pre-match configuration only
- No computer vision fields
- No fallback transport routing
- Single send attempt (no retry loop)

Operator flow:

1. Drag one of 6 legal presets to each required zone A/B/C/D
2. Click `Send to Robot`
3. Lock configuration before match start

Keyboard:

- `S` send
- `L` lock/unlock
- `R` reset

---

## 2) Fixed domain contract

### Legal preset sequences (6 only, ordered)

1. `BBYY`
2. `BYYB`
3. `YYBB`
4. `YBBY`
5. `BYBY`
6. `YBYB`

### Zones (all required)

- `zoneA` (short label `A`)
- `zoneB` (short label `B`)
- `zoneC` (short label `C`)
- `zoneD` (short label `D`)

### Colors

- `blue`
- `yellow`

---

## 3) Payload the frontend sends (canonical contract)

```json
{
  "version": 1,
  "messageId": "uuid-v4",
  "locked": true,
  "updatedAt": "2026-03-26T00:00:00.000Z",
  "assignments": {
    "zoneA": ["blue", "blue", "yellow", "yellow"],
    "zoneB": ["blue", "yellow", "yellow", "blue"],
    "zoneC": ["yellow", "yellow", "blue", "blue"],
    "zoneD": ["yellow", "blue", "blue", "yellow"]
  },
  "sequences": {
    "zoneA": "BBYY",
    "zoneB": "BYYB",
    "zoneC": "YYBB",
    "zoneD": "YBBY"
  }
}
```

Notes:

- `forceOverride` may be present optionally, but is not required for V1.
- `sequences` are deterministic and should be considered the primary compact form for strategy logic.

---

## 4) HTTP contract expected by frontend transport

Frontend transport now uses only `httpLocalTransport` and requires:

- `ROBOT_CONFIG_URL` to be set

`ROBOT_CONFIG_URL` must point to a ROS bridge HTTP endpoint, for example:

- `http://127.0.0.1:8088/pre-match/config`

### Request

- `POST ROBOT_CONFIG_URL`
- Body = payload above

### Required success response shape (HTTP 200)

```json
{
  "success": true,
  "message": "Robot config persisted successfully",
  "timestamp": "2026-03-26T00:00:00.000Z",
  "ack": {
    "messageId": "uuid-v4",
    "accepted": true,
    "persisted": true,
    "lockApplied": true,
    "configHash": "16-char-hash",
    "storedAt": "2026-03-26T00:00:00.000Z",
    "reason": null
  }
}
```

### Required reject response shape (HTTP 400)

```json
{
  "success": false,
  "message": "Robot rejected config: <reason>",
  "timestamp": "2026-03-26T00:00:00.000Z",
  "ack": {
    "messageId": "uuid-v4",
    "accepted": false,
    "persisted": false,
    "lockApplied": false,
    "configHash": "",
    "storedAt": "2026-03-26T00:00:00.000Z",
    "reason": "<reason>"
  }
}
```

### Connection check

Frontend may call `GET ROBOT_CONFIG_URL` for health.

- Return `200` when bridge is alive.
- Any non-200 is treated as disconnected in UI.

---

## 5) Non-negotiable behavior requirements for ROS bridge

1. Validate all required zones exist and are non-null.
2. Validate sequences are in legal set: `BBYY, BYYB, YYBB, YBBY, BYBY, YBYB`.
3. Persist accepted config to disk immediately.
4. Return deterministic ACK (include `configHash`).
5. Preserve last accepted config locally so match can run without further network communication.
6. Be idempotent by `messageId` (if same `messageId`, return same ACK).

---

## 6) Recommended ROS2 implementation plan

## 6.1 Create/repair Python package layout in `strategy`

Current `setup.py` declares many console entry points, but `src/strategy/strategy/` Python sources are not present in the scanned tree. First ensure package exists:

- `src/strategy/strategy/__init__.py`
- Add new modules described below.

## 6.2 Add a dedicated pre-match bridge node

Create:

- `src/strategy/strategy/pre_match_config_bridge.py`
- `src/strategy/strategy/pre_match_config_store.py`

Bridge responsibilities:

- Run local HTTP server on `127.0.0.1:8088` (or configurable port)
- Implement:
  - `GET /pre-match/config` (health + current persisted state)
  - `POST /pre-match/config` (validate + persist + ACK)
- Publish accepted config into ROS graph for strategy consumers

Dependency approach:

- Prefer Python stdlib HTTP server to avoid external dependency friction.
- If FastAPI is used, ensure it is declared and available in deployment environment.

## 6.3 Add entry point

Update `src/strategy/setup.py`:

- Add:
  - `'pre_match_config_bridge=strategy.pre_match_config_bridge:main'`

## 6.4 Launch integration

Update `src/strategy/launch/strategy_launch.py`:

- Launch bridge process alongside strategy server.
- Keep it local-only (bind `127.0.0.1`).

---

## 7) ROS internal interface recommendation

Two valid options; choose one:

### Option A (fastest): publish JSON string

- Topic: `/strategy/pre_match_config_json`
- Type: `std_msgs/msg/String`
- Payload: exact JSON persisted by bridge

Pros:

- No interface package changes.

Cons:

- Less type-safe.

### Option B (preferred): add typed custom messages

Add in `ros_custom_messages`:

- `msg/PreMatchConfig.msg`

Suggested fields:

```text
string message_id
bool locked
string updated_at
string zone_a_sequence
string zone_b_sequence
string zone_c_sequence
string zone_d_sequence
string config_hash
```

Then:

- Bridge publishes `/strategy/pre_match_config` with transient-local QoS.
- Strategy server subscribes and caches latest valid config.

If Option B chosen:

- Update `ros_custom_messages/CMakeLists.txt` `rosidl_generate_interfaces(...)`
- Update `ros_custom_messages/package.xml` if needed
- Rebuild workspace.

---

## 8) Strategy-side consumption rules

At strategy runtime:

1. Load cached persisted pre-match config at startup.
2. If a fresh bridge message arrives before match start, replace cache.
3. After match starts, use cached config only (no dependency on live comm).
4. Convert zone sequences to task-generation decisions.

Suggested mapping object in strategy code:

```python
PRE_MATCH_SEQUENCES = {
    "zoneA": "BBYY",
    "zoneB": "BYYB",
    "zoneC": "YYBB",
    "zoneD": "YBBY",
}
```

Then map each sequence to your existing static/dynamic task generator behavior.

---

## 9) Files in frontend that define this contract

- `types/index.ts`
- `lib/presets.ts`
- `lib/zones.ts`
- `features/match-config/store.ts`
- `app/api/match-config/send/route.ts`
- `lib/transport/http-local.ts`
- `app/api/robot/config/route.ts`
- `lib/robot-storage.ts`

Important current transport behavior:

- `lib/transport/index.ts` now hardwires `httpLocalTransport`.
- No runtime fallback to mock transport from env mode switch.

---

## 10) End-to-end acceptance checklist (for ROS AI agent)

1. Start ROS bridge.
2. Set frontend env:
   - `ROBOT_CONFIG_URL=http://127.0.0.1:8088/pre-match/config`
3. From frontend UI, assign A/B/C/D and send.
4. Verify bridge returns `success: true` with ACK.
5. Verify bridge persisted config to disk.
6. Verify strategy node can read/use that persisted config.
7. Stop frontend and network path, keep ROS/robot running.
8. Verify strategy still runs from last persisted pre-match config.

---

## 11) Known repo observations for the ROS AI agent

- `ros_custom_messages` exists and is active (`TaskMsg`, `GetMapState.srv`, etc.).
- `strategy/setup.py` already declares many entry points.
- Current tree scan did not show Python module files under `src/strategy/strategy/`; package structure likely needs cleanup/restore before adding the bridge.

---

## 12) Minimal response compatibility summary

The frontend only needs this to mark send success:

- HTTP `200`
- JSON containing:
  - `success: true`
  - `timestamp: <iso>`
  - `ack.persisted: true`

Everything else is strongly recommended and already expected by UI/status panels.

