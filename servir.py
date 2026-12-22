"""Servidor local de la demo (sin dependencias).
Uso:  python servir.py   ->  http://127.0.0.1:5173
Fuerza los tipos MIME correctos: en Windows, Python suele servir .js como text/plain
y el navegador bloquea los módulos ES.
"""
import http.server
import os
import socketserver

PORT = int(os.environ.get("PORT", "5173"))
os.chdir(os.path.dirname(os.path.abspath(__file__)))


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".css": "text/css",
        ".json": "application/json",
        ".svg": "image/svg+xml",
        ".html": "text/html",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(("127.0.0.1", PORT), Handler) as httpd:
    print(f"Demo Pulsman en http://127.0.0.1:{PORT}")
    httpd.serve_forever()
