#!/usr/bin/env python3
"""Security regressions exercised over an owned ephemeral loopback server."""
import http.client
import importlib.util
import pathlib
import socket
import threading
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("bridge_server", ROOT / "server.py")
bridge = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bridge)


class BridgeSecurityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = bridge.BridgeHTTPServer(("127.0.0.1", 0), bridge.BridgeRequestHandler, "http://127.0.0.1:1", "")
        cls.port = cls.server.server_address[1]
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.thread.join(timeout=3)
        cls.server.server_close()
        assert not cls.thread.is_alive()

    def request(self, path, host=None, origin=None, method="GET"):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=3)
        conn.putrequest(method, path, skip_host=True)
        if host is not None:
            for value in host if isinstance(host, list) else [host]:
                conn.putheader("Host", value)
        if origin is not None:
            for value in origin if isinstance(origin, list) else [origin]:
                conn.putheader("Origin", value)
        conn.endheaders()
        response = conn.getresponse()
        status = response.status
        response.read()
        conn.close()
        return status

    def test_host_rebinding_and_malformed_authorities_rejected(self):
        for host in ("evil.example", f"evil.example:{self.port}", f"localhost:{self.port + 1}",
                     f"localhost:{self.port}@evil.example", "localhost:abc", "localhost", "",
                     [f"localhost:{self.port}", "evil.example"], None):
            with self.subTest(host=host):
                self.assertIn(self.request("/api/health", host), (400, 403))
                self.assertIn(self.request("/", host), (400, 403))

    def test_loopback_hosts_and_same_origin(self):
        for name in ("localhost", "127.0.0.1"):
            host = f"{name}:{self.port}"
            with self.subTest(host=host):
                self.assertEqual(self.request("/api/health", host), 200)
                self.assertEqual(self.request("/api/health", host, f"http://{host}"), 200)
                self.assertEqual(self.request("/api/health", host, "https://evil.example"), 403)
                self.assertEqual(self.request("/", host), 200)

    def test_ipv6_loopback_host_and_origin(self):
        try:
            with socket.socket(socket.AF_INET6, socket.SOCK_STREAM) as probe:
                probe.bind(('::1', 0))
        except OSError as exc:
            self.skipTest(f'IPv6 loopback unavailable: {exc}')

        class IPv6Bridge(bridge.BridgeHTTPServer):
            address_family = socket.AF_INET6

        server = IPv6Bridge(('::1', 0), bridge.BridgeRequestHandler, 'http://127.0.0.1:1', '')
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            port = server.server_address[1]
            for host, origin, expected in (
                (f'[::1]:{port}', f'http://[::1]:{port}', 200),
                (f'[::1]:{port}', 'https://evil.example', 403),
                (f'evil.example:{port}', None, 403),
            ):
                conn = http.client.HTTPConnection('::1', port, timeout=3)
                headers = {'Host': host}
                if origin:
                    headers['Origin'] = origin
                conn.request('GET', '/api/health', headers=headers)
                response = conn.getresponse()
                self.assertEqual(response.status, expected)
                response.read()
                conn.close()
        finally:
            server.shutdown()
            thread.join(timeout=3)
            server.server_close()
            self.assertFalse(thread.is_alive())

    def test_duplicate_origins_are_rejected(self):
        host = f"localhost:{self.port}"
        good = f"http://{host}"
        for origins in ([good, "https://evil.example"], [good, good]):
            for method in ("GET", "POST"):
                with self.subTest(origins=origins, method=method):
                    self.assertEqual(self.request("/api/health", host, origins, method), 403)

    def test_public_assets_and_private_files(self):
        self.assertTrue((ROOT / "tests/test_phase4_bridge_security.py").is_file())
        host = f"localhost:{self.port}"
        for path in ("/", "/index.html", "/styles/engine.css", "/js/v3-shell.js", "/assets/fonts/fonts.css", "/shaders/jarvis-core.glsl", "/vendor/three.module.min.js", "/vendor/three.core.min.js", "/vendor/OrbitControls.js"):
            with self.subTest(path=path):
                self.assertEqual(self.request(path, host), 200)
        for path in ("/server.py", "/tests/test_phase4_bridge_security.py", "/CRITIQUE-LOG.md", "/evidence/", "/assets/../server.py", "/assets/%2e%2e/server.py", "/%2e%2e/server.py"):
            with self.subTest(path=path):
                self.assertIn(self.request(path, host), (403, 404))


if __name__ == "__main__":
    unittest.main()
