from setuptools import setup, find_packages
import os
from glob import glob

package_name = 'eurobot_config_bridge'

setup(
    name=package_name,
    version='1.0.0',
    packages=find_packages(include=[package_name, f'{package_name}.*']),
    data_files=[
        ('share/ament_index/resource_index/packages', ['resource/' + package_name]),
        ('share/' + package_name, ['package.xml']),
        (os.path.join('share', package_name, 'launch'), glob('launch/*.py')),
    ],
    install_requires=['setuptools'],
    zip_safe=True,
    maintainer='Rami',
    maintainer_email='rami@eurobot.team',
    description='ROS2 bridge for Eurobot pre-match static configuration interface',
    license='MIT',
    tests_require=['pytest'],
    entry_points={
        'console_scripts': [
            'config_publisher = eurobot_config_bridge.config_publisher_node:main',
        ],
    },
)
