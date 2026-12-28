# Eurobot 2026: match setup

Before a Eurobot match, the crates on the table are shuffled and the robot has to know their order. This page lets the team enter it in a few seconds and sends it to the robot.

![The page: the table, the six arrangements and the message for the robot](docs/images/interface.webp)

Each of the four zones holds two blue and two yellow crates, so there are six possible orders. Drag one onto each zone, press Send, then Lock.

It is a backup: the robot normally reads the crates with its camera, and this works when the camera does not.

## How it works

```mermaid
flowchart LR
  ui[Web page] -- HTTP --> node[ROS 2 node]
  node -- "/match_config" --> robot[Robot's strategy]
```

The page sends the order to a ROS 2 node, which publishes it as text on `/match_config`:

```text
P1: BBYY, P2: YYBB, P3: BYYB, P4: YBYB
```

`B` is a blue crate and `Y` a yellow one. The zones A, B, C and D of the page are P1, P2, P3 and P4 on the robot. The topic keeps its last message, so a node that starts later still gets it.

## Run it

**On the robot**, with Ubuntu 22.04 and ROS 2 Humble. Clone this repository in the `src` folder of a workspace, then:

```bash
source /opt/ros/humble/setup.bash
colcon build --packages-select eurobot_config_bridge
source install/setup.bash
ros2 launch eurobot_config_bridge config_bridge.launch.py
```

It listens on port 5050: `POST /config` receives the setup, `GET /status` returns the last one.

**The page**, with Node.js 20 or newer:

```bash
cd web-ui
echo 'ROBOT_CONFIG_URL=http://127.0.0.1:5050/config' > .env.local
npm install
npm run dev
```

Open http://localhost:3000. If the robot is another computer, put its address in `.env.local`. To try the page without a robot, use `http://127.0.0.1:3000/api/robot/config`: the page then answers itself.

Keys: `S` sends, `L` locks or unlocks, `R` starts again.

More about the robots and their electronics: [Electrique-Eurobot-IEEE-INSAT-2026](https://github.com/Rami-Troudi/Electrique-Eurobot-IEEE-INSAT-2026).
