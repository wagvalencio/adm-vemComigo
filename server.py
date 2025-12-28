from http.server import SimpleHTTPRequestHandler
from socketserver import TCPServer

PORT = 8000

with TCPServer(("", PORT), SimpleHTTPRequestHandler) as httpd:
    print(f"Servidor rodando em http://localhost:{PORT}")
    httpd.serve_forever()

