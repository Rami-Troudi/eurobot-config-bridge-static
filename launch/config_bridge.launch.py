"""Launch file for Eurobot config bridge."""

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node


def generate_launch_description():
    http_port_arg = DeclareLaunchArgument(
        'http_port',
        default_value='5050',
        description='HTTP server port for receiving config from web UI'
    )
    
    topic_name_arg = DeclareLaunchArgument(
        'topic_name',
        default_value='/match_config',
        description='ROS2 topic name for publishing config'
    )
    
    config_publisher_node = Node(
        package='eurobot_config_bridge',
        executable='config_publisher',
        name='config_publisher',
        parameters=[{
            'http_port': LaunchConfiguration('http_port'),
            'topic_name': LaunchConfiguration('topic_name'),
        }],
        output='screen',
        emulate_tty=True,
    )
    
    return LaunchDescription([
        http_port_arg,
        topic_name_arg,
        config_publisher_node,
    ])
