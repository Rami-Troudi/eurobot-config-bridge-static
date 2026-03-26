# Eurobot 2026 Pre-Match Static Configuration Interface

Static/manual pre-match tool to configure crate arrangements quickly, lock the final state, and send a deterministic payload to the robot before match start.

## What this version is

- Manual only (no computer vision)
- Fast operator workflow under time pressure
- 6 legal presets with drag/drop assignment
- Lock + unlock confirmation
- Deterministic payload and persisted robot ACK

## Features

- Visual field map with explicit interactive zones
- Preset panel (ordered legal combinations)
- Top status bar (state, connection, transmit status)
- Payload preview panel (exact JSON sent)
- Actions: Send, Lock/Unlock, Reset
- Keyboard shortcuts: `S` send, `L` lock/unlock, `R` reset

## Installation

```bash
cd eurobot-config
npm install
```

## Running

```bash
# Development
npm run dev

# Production build
npm run build
npm start
```

Open: `http://localhost:3000`

## Static operator workflow

1. Assign presets to all required zones (`A`, `B`, `C`, `D`)
2. Verify payload preview
3. Press Send (`S`)
4. Lock configuration (`L`) before match start

After successful send, the robot-side persisted config can be reused locally by robot software during match execution.

## Payload format (static V1)

```json
{
  "version": 1,
  "messageId": "uuid",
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

## API routes

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/match-config` | Get current operator config |
| POST | `/api/match-config` | Save operator config |
| DELETE | `/api/match-config` | Reset operator config |
| POST | `/api/match-config/send` | Send payload to configured transport |
| GET | `/api/robot/config` | Read persisted robot-side config |
| POST | `/api/robot/config` | Persist robot-side config and return ACK |

## Transport mode

- `http-local` only: sends to `ROBOT_CONFIG_URL`

Environment:

```bash
ROBOT_CONFIG_URL=http://127.0.0.1:3000/api/robot/config
```

## Project structure

```text
eurobot-config/
├── app/
│   ├── api/
│   │   ├── match-config/
│   │   │   ├── route.ts
│   │   │   └── send/route.ts
│   │   └── robot/config/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/
│   ├── field-map.tsx
│   ├── preset-card.tsx
│   ├── preset-panel.tsx
│   ├── drop-zone.tsx
│   ├── status-bar.tsx
│   ├── payload-preview.tsx
│   └── action-panel.tsx
├── features/match-config/
│   ├── store.ts
│   └── hooks.ts
├── lib/
│   ├── presets.ts
│   ├── zones.ts
│   ├── storage.ts
│   ├── robot-storage.ts
│   ├── transport/
│   │   ├── adapter.ts
│   │   ├── mock.ts
│   │   ├── http-local.ts
│   │   └── index.ts
│   └── utils.ts
└── types/
    └── index.ts
```
