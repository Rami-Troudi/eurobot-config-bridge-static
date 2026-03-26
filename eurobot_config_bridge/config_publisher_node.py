#!/usr/bin/env python3
"""
ROS2 Config Publisher Node for Eurobot Pre-Match Configuration.

Receives configuration from web UI via HTTP and publishes to /match_config topic.
Output format: "P1: YYBB, P2: BBYY, P3: YYBB, P4: BBYY"
"""

import rclpy
from rclpy.node import Node
from rclpy.qos import QoSProfile, ReliabilityPolicy, DurabilityPolicy
from std_msgs.msg import String
from typing import Optional

from .config_types import ConfigPayload, ConfigAck, StoredConfig, utc_now_iso
from .http_server import ConfigHttpServer


class ConfigPublisherNode(Node):
    """ROS2 node that bridges HTTP config to ROS2 topic."""

    def __init__(self):
        super().__init__('config_publisher')
        
        self.declare_parameter('http_port', 5050)
        self.declare_parameter('topic_name', '/match_config')
        
        self.http_port = self.get_parameter('http_port').value
        self.topic_name = self.get_parameter('topic_name').value
        
        qos = QoSProfile(
            reliability=ReliabilityPolicy.RELIABLE,
            durability=DurabilityPolicy.TRANSIENT_LOCAL,
            depth=1
        )
        self.publisher = self.create_publisher(String, self.topic_name, qos)
        
        self.stored_config: Optional[StoredConfig] = None
        
        self.http_server = ConfigHttpServer(port=self.http_port)
        self.http_server.set_config_callback(self._on_config_received)
        self.http_server.set_status_callback(self._get_status)
        self.http_server.start()
        
        self.get_logger().info(f'Config Publisher started')
        self.get_logger().info(f'  HTTP server: http://0.0.0.0:{self.http_port}')
        self.get_logger().info(f'  Publishing to: {self.topic_name}')

    def _on_config_received(self, payload: ConfigPayload) -> ConfigAck:
        """Handle incoming config from HTTP POST."""
        now = utc_now_iso()
        
        self.stored_config = StoredConfig(payload=payload, received_at=now)
        
        ros_string = self.stored_config.to_ros_string()
        
        msg = String()
        msg.data = ros_string
        self.publisher.publish(msg)
        
        self.get_logger().info(f'Published config: {ros_string}')
        
        ack = ConfigAck(
            messageId=payload.messageId,
            accepted=True,
            persisted=True,
            lockApplied=payload.locked,
            configHash=self.stored_config.compute_hash(),
            storedAt=now,
            reason=None
        )
        
        return ack

    def _get_status(self) -> dict:
        """Get current status for HTTP GET /status."""
        if self.stored_config:
            return {
                'online': True,
                'lastConfig': self.stored_config.to_ros_string(),
                'lastUpdated': self.stored_config.received_at,
                'locked': self.stored_config.payload.locked,
            }
        return {
            'online': True,
            'lastConfig': None,
            'lastUpdated': None,
            'locked': False,
        }

    def destroy_node(self):
        """Clean shutdown."""
        self.http_server.stop()
        super().destroy_node()


def main(args=None):
    rclpy.init(args=args)
    
    node = ConfigPublisherNode()
    
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
