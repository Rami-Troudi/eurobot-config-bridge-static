"""Data types and utilities for Eurobot config bridge."""

from dataclasses import dataclass, field
from typing import Dict, List, Optional
from datetime import datetime, timezone
import hashlib
import json

ZONE_TO_PLACE = {
    'zoneA': 'P1',
    'zoneB': 'P2',
    'zoneC': 'P3',
    'zoneD': 'P4',
}

PLACE_TO_ZONE = {v: k for k, v in ZONE_TO_PLACE.items()}


def utc_now_iso() -> str:
    """Get current UTC time as ISO string."""
    return datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z')


@dataclass
class ConfigPayload:
    """Incoming payload from web UI."""
    version: int
    messageId: str
    locked: bool
    updatedAt: str
    assignments: Dict[str, Optional[List[str]]]
    sequences: Dict[str, Optional[str]]
    forceOverride: bool = False

    @classmethod
    def from_dict(cls, data: dict) -> 'ConfigPayload':
        return cls(
            version=data.get('version', 1),
            messageId=data.get('messageId', ''),
            locked=data.get('locked', False),
            updatedAt=data.get('updatedAt', ''),
            assignments=data.get('assignments', {}),
            sequences=data.get('sequences', {}),
            forceOverride=data.get('forceOverride', False),
        )


@dataclass
class StoredConfig:
    """Internal representation of stored config."""
    payload: ConfigPayload
    received_at: str = field(default_factory=utc_now_iso)
    
    def to_ros_string(self) -> str:
        """
        Format config for ROS2 topic.
        Output: "P1: YYBB, P2: BBYY, P3: YYBB, P4: BBYY"
        """
        parts = []
        for zone_id in ['zoneA', 'zoneB', 'zoneC', 'zoneD']:
            place = ZONE_TO_PLACE[zone_id]
            sequence = self.payload.sequences.get(zone_id)
            if sequence:
                parts.append(f'{place}: {sequence}')
            else:
                parts.append(f'{place}: ----')
        return ', '.join(parts)

    def compute_hash(self) -> str:
        """Compute deterministic hash of config for acknowledgment."""
        content = json.dumps(self.payload.sequences, sort_keys=True)
        return hashlib.sha256(content.encode()).hexdigest()[:16]


@dataclass
class ConfigAck:
    """Acknowledgment response to web UI."""
    messageId: str
    accepted: bool
    persisted: bool
    lockApplied: bool
    configHash: str
    storedAt: str
    reason: Optional[str] = None

    def to_dict(self) -> dict:
        return {
            'messageId': self.messageId,
            'accepted': self.accepted,
            'persisted': self.persisted,
            'lockApplied': self.lockApplied,
            'configHash': self.configHash,
            'storedAt': self.storedAt,
            'reason': self.reason,
        }


def format_response(success: bool, message: str, ack: Optional[ConfigAck] = None) -> dict:
    """Format HTTP response matching web UI contract."""
    response = {
        'success': success,
        'message': message,
        'timestamp': utc_now_iso(),
    }
    if ack:
        response['ack'] = ack.to_dict()
    return response
