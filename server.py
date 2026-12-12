"""Serve Economy Tales and route clean app URLs to its single HTML entry point."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parent
APP_ROUTES = {"/homepage", "/map"} | {"/level{}".format(number) for number in range(1, 6)}


class GameRequestHandler(SimpleHTTPRequestHandler):
    """Serve static files from this project and the app shell for known routes."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def translate_path(self, path):
        route = urlsplit(path).path.rstrip("/") or "/"
        if route in APP_ROUTES:
            path = "/index.html"
        return super().translate_path(path)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 8000), GameRequestHandler) as server:
        print("Serving Economy Tales at http://localhost:8000/homepage")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")
