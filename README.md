# Eurobot Config Stack (UI + ROS2 Bridge)

This repository now contains both:

- `web-ui/` → Next.js static/manual pre-match configuration interface
- `eurobot_config_bridge/` → ROS2 node that receives UI payloads over HTTP and publishes `/match_config`

## Quick Start (Ubuntu 22 + ROS2 Humble)

### 1) Run ROS2 bridge

```bash
cd eurobot-config-bridge-static
source /opt/ros/humble/setup.bash
colcon build --packages-select eurobot_config_bridge
source install/setup.bash
ros2 launch eurobot_config_bridge config_bridge.launch.py
```

Default bridge HTTP endpoint: `http://localhost:5050/config`

### 2) Run UI

Open another terminal:

```bash
cd eurobot-config-bridge-static/web-ui
echo 'ROBOT_CONFIG_URL=http://127.0.0.1:5050/config' > .env.local
npm install
npm run dev
```

Open: `http://localhost:3000`

## Repository layout

```text
eurobot-config-bridge-static/
├── eurobot_config_bridge/      # ROS2 bridge package
├── launch/                     # ROS2 launch files
├── web-ui/                     # Next.js operator UI
├── package.xml
├── setup.py
└── README.md
```

## Bridge output format

Published message format:

`P1: YYBB, P2: BBYY, P3: YYBB, P4: BBYY`

Zone mapping:

| Web UI Zone | Robot Place |
|-------------|-------------|
| zoneA       | P1          |
| zoneB       | P2          |
| zoneC       | P3          |
| zoneD       | P4          |

## Notes

- Manual static fallback flow only (no vision integration in this stack)
- Bridge uses transient_local QoS so late subscribers receive latest config
- Keep `ROBOT_CONFIG_URL` in `web-ui/.env.local` aligned with bridge host/IP
