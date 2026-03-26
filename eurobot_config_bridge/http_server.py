"""Threaded HTTP server for receiving config from web UI."""

import json
import threading
from http.server import HTTPServer, BaseHTTPRequestHandler
from typing import Callable, Optional

from .config_types import ConfigPayload, ConfigAck, StoredConfig, format_response

_config_callback: Optional[Callable[[ConfigPayload], ConfigAck]] = None
_status_callback: Optional[Callable[[], dict]] = None


class ConfigRequestHandler(BaseHTTPRequestHandler):
    """HTTP handler for config endpoints."""

    def log_message(self, format, *args):
        pass

    def _send_json(self, data: dict, status: int = 200):
        body = json.dumps(data).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        """Handle CORS preflight."""
        self.send_response(204)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_GET(self):
        """Handle GET /status."""
        if self.path == '/status':
            if _status_callback:
                status_data = _status_callback()
                self._send_json(status_data)
            else:
                self._send_json({'online': True, 'lastConfig': None, 'lastUpdated': None, 'locked': False})
        else:
            self._send_json({'error': 'Not found'}, 404)

    def do_POST(self):
        """Handle POST /config."""
        if self.path == '/config':
            try:
                content_length = int(self.headers.get('Content-Length', 0))
                body = self.rfile.read(content_length)
                data = json.loads(body.decode('utf-8'))
                
                payload = ConfigPayload.from_dict(data)
                
                if _config_callback:
                    ack = _config_callback(payload)
                    response = format_response(True, 'Config received and published', ack)
                    self._send_json(response)
                else:
                    response = format_response(False, 'No config handler registered')
                    self._send_json(response, 500)
                    
            except json.JSONDecodeError as e:
                response = format_response(False, f'Invalid JSON: {str(e)}')
                self._send_json(response, 400)
            except Exception as e:
                response = format_response(False, f'Error processing config: {str(e)}')
                self._send_json(response, 500)
        else:
            self._send_json({'error': 'Not found'}, 404)


class ConfigHttpServer:
    """Threaded HTTP server wrapper."""
    
    def __init__(self, port: int = 5050):
        self.port = port
        self.server: Optional[HTTPServer] = None
        self.thread: Optional[threading.Thread] = None

    def set_config_callback(self, callback: Callable[[ConfigPayload], ConfigAck]):
        """Set callback for config POST requests."""
        global _config_callback
        _config_callback = callback

    def set_status_callback(self, callback: Callable[[], dict]):
        """Set callback for status GET requests."""
        global _status_callback
        _status_callback = callback

    def start(self):
        """Start HTTP server in background thread."""
        self.server = HTTPServer(('0.0.0.0', self.port), ConfigRequestHandler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def stop(self):
        """Stop HTTP server."""
        global _config_callback, _status_callback
        if self.server:
            self.server.shutdown()
            self.server = None
        if self.thread:
            self.thread.join(timeout=2.0)
            self.thread = None
        _config_callback = None
        _status_callback = None
