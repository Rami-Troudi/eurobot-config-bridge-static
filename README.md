# Eurobot Config Bridge

ROS2 package that bridges the Eurobot pre-match configuration web interface with ROS2.

## Overview

This package provides a ROS2 node that:
1. Runs an HTTP server (default port 5050) to receive configuration from the web UI
2. Parses the JSON payload and formats it for the robot
3. Publishes to `/match_config` topic with transient_local QoS (latched)

**Output format:** `P1: YYBB, P2: BBYY, P3: YYBB, P4: BBYY`

## Zone Mapping

| Web UI Zone | Robot Place |
|-------------|-------------|
| zoneA       | P1          |
| zoneB       | P2          |
| zoneC       | P3          |
| zoneD       | P4          |

## Build

```bash
cd /home/rami/Desktop/Github/Rami\ Vision
colcon build --packages-select eurobot_config_bridge
source install/setup.bash
```

## Run

### Using launch file (recommended)

```bash
ros2 launch eurobot_config_bridge config_bridge.launch.py
```

With custom parameters:

```bash
ros2 launch eurobot_config_bridge config_bridge.launch.py http_port:=5051 topic_name:=/my_config
```

### Direct execution

```bash
ros2 run eurobot_config_bridge config_publisher --ros-args -p http_port:=5050 -p topic_name:=/match_config
```

## Web UI Configuration

Set the robot endpoint in your web UI's `.env.local`:

```
ROBOT_CONFIG_URL=http://<raspberry-pi-ip>:5050/config
```

Example for local testing:
```
ROBOT_CONFIG_URL=http://localhost:5050/config
```

## HTTP API

### POST /config

Receive configuration from web UI.

**Request:**
```json
{
  "version": 1,
  "messageId": "uuid-v4",
  "locked": true,
  "updatedAt": "2025-03-26T18:00:00Z",
  "assignments": {
    "zoneA": ["yellow", "yellow", "blue", "blue"],
    "zoneB": ["blue", "blue", "yellow", "yellow"],
    "zoneC": ["yellow", "blue", "yellow", "blue"],
    "zoneD": ["blue", "yellow", "blue", "yellow"]
  },
  "sequences": {
    "zoneA": "YYBB",
    "zoneB": "BBYY",
    "zoneC": "YBYB",
    "zoneD": "BYBY"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Config received and published",
  "timestamp": "2025-03-26T18:00:00Z",
  "ack": {
    "messageId": "uuid-v4",
    "accepted": true,
    "persisted": true,
    "lockApplied": true,
    "configHash": "abc123def456",
    "storedAt": "2025-03-26T18:00:00Z",
    "reason": null
  }
}
```

### GET /status

Check bridge status and last received config.

**Response:**
```json
{
  "online": true,
  "lastConfig": "P1: YYBB, P2: BBYY, P3: YBYB, P4: BYBY",
  "lastUpdated": "2025-03-26T18:00:00Z",
  "locked": true
}
```

## Testing

### Test HTTP endpoint with curl

```bash
# Check status
curl http://localhost:5050/status

# Send config
curl -X POST http://localhost:5050/config \
  -H "Content-Type: application/json" \
  -d '{
    "version": 1,
    "messageId": "test-123",
    "locked": true,
    "updatedAt": "2025-03-26T18:00:00Z",
    "assignments": {},
    "sequences": {
      "zoneA": "YYBB",
      "zoneB": "BBYY",
      "zoneC": "YYBB",
      "zoneD": "BBYY"
    }
  }'
```

### Monitor ROS2 topic

```bash
ros2 topic echo /match_config
```

## Integration with EURO_ROS2

The strategy node (e.g., `static_smach.py`) should subscribe to `/match_config`:

```python
from std_msgs.msg import String
from rclpy.qos import QoSProfile, DurabilityPolicy

# In __init__
qos = QoSProfile(durability=DurabilityPolicy.TRANSIENT_LOCAL, depth=1)
self.config_sub = self.create_subscription(
    String,
    '/match_config',
    self.config_callback,
    qos
)
self.crate_config = {}

def config_callback(self, msg):
    # Parse: "P1: YYBB, P2: BBYY, P3: YYBB, P4: BBYY"
    for part in msg.data.split(', '):
        place, pattern = part.split(': ')
        self.crate_config[place] = pattern
    self.get_logger().info(f'Received crate config: {self.crate_config}')
```

## Architecture

```
┌─────────────────────────────────┐
│     Web UI (eurobot-config)     │
│  http://laptop:3000             │
└──────────────┬──────────────────┘
               │ POST /config
               ▼
┌─────────────────────────────────┐
│   Config Bridge (this package)  │
│   http://raspberry-pi:5050      │
│                                 │
│   ┌─────────────────────────┐   │
│   │ HTTP Server (port 5050) │   │
│   └───────────┬─────────────┘   │
│               │                 │
│   ┌───────────▼─────────────┐   │
│   │ ROS2 Config Publisher   │   │
│   │ /match_config topic     │   │
│   └───────────┬─────────────┘   │
└───────────────┼─────────────────┘
                │ std_msgs/String
                ▼
┌─────────────────────────────────┐
│   Strategy Node (EURO_ROS2)     │
│   Subscribes to /match_config   │
│   Uses config for task planning │
└─────────────────────────────────┘
```

## Notes

- This is a **standalone fallback system**, independent from vision-based configuration
- Uses transient_local QoS so late subscribers receive the last published config
- HTTP server runs in a separate thread to not block ROS2 spin
- No modifications to EURO_ROS2 repo required - this package is self-contained
