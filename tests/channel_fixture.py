"""Real loopback SSE/WebSocket fixtures for the browser checks. No external traffic."""
from base64 import b64encode
from hashlib import sha1
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from threading import Condition, Thread
import json

class ChannelFixture:
	def __init__(self):
		wake = self.wake = Condition()
		self.connections = dict(sse=0, ws=0)
		self.events = []
		self.value = "initial"
		self.temporary_failure = False
		fixture = self

		class Handler(SimpleHTTPRequestHandler):
			def __init__(self, *args):
				super().__init__(*args, directory=Path(__file__).resolve().parents[1] / "web")

			def log_message(self, *args):
				pass

			def do_GET(self):
				path = urlsplit(self.path).path
				if path == "/__channels/snapshot":
					if fixture.temporary_failure:
						fixture.temporary_failure = False
						self.send_error(503)
						return
					return self.html("<p>" + fixture.value + "</p>")
				if path == "/__channels/items/1":
					return self.html("<p>new item</p>")
				if path == "/__channels/unexpected":
					return self.html("<p>wrong route</p>")
				transport = {"/__channels/sse":"sse", "/__channels/ws":"ws"}.get(path)
				if not transport:
					return super().do_GET()

				with wake:
					fixture.connections[transport] += 1
					next_event = len(fixture.events)
					wake.notify_all()
				if transport == "ws":
					key = self.headers["Sec-WebSocket-Key"] + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
					self.send_response(101)
					self.send_header("Upgrade", "websocket")
					self.send_header("Connection", "Upgrade")
					self.send_header("Sec-WebSocket-Accept", b64encode(sha1(key.encode()).digest()).decode())
					self.end_headers()
				else:
					self.send_response(200)
					self.send_header("Content-Type","text/event-stream")
					self.send_header("Cache-Control","no-cache")
					self.end_headers()
					self.wfile.write(b": ready\n\n")
					self.wfile.flush()
				self.close_connection = True
				try:
					while True:
						with wake:
							if not wake.wait_for(lambda: next_event < len(fixture.events), 5):
								continue
							event = fixture.events[next_event]
							next_event += 1
						if event is None:
							return
						data = json.dumps(event).encode()
						if transport == "ws":
							assert len(data) < 126
							packet = bytes([129,len(data)]) + data
						else:
							packet = b"data: " + data + b"\n\n"
						self.wfile.write(packet)
						self.wfile.flush()
				except (OSError, ConnectionError):
					pass

			def html(self, fragment):
				body = fragment.encode()
				self.send_response(200)
				self.send_header("Content-Type","text/html; charset=utf-8")
				self.send_header("Content-Length",str(len(body)))
				self.end_headers()
				self.wfile.write(body)

		self.server = ThreadingHTTPServer(("127.0.0.1",0), Handler)
		self.origin = "http://127.0.0.1:" + str(self.server.server_port)

	def emit(self, event):
		with self.wake:
			self.events.append(event)
			self.wake.notify_all()

	def __enter__(self):
		Thread(target=self.server.serve_forever, daemon=True).start()
		return self

	def __exit__(self, *_):
		self.emit(None)
		self.server.shutdown()
		self.server.server_close()
