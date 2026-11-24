#!/usr/bin/env python3
"""Loopback-only static server and allowlisted read-only Savant snapshot bridge."""
from __future__ import annotations

import argparse
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
import os
import pathlib
import signal
import socket
import sys
import urllib.error
import urllib.parse
import urllib.request

ROOT_DIR = pathlib.Path(__file__).resolve().parent
ALLOWED_BIND_HOSTS = frozenset({"127.0.0.1", "localhost", "::1"})
ALLOWED_SAVANT_HOSTS = frozenset({"127.0.0.1", "localhost", "::1", "100.70.25.125"})
ALLOWED_SAVANT_SCHEMES = frozenset({"http", "https"})

MIME_OVERRIDES = {
    ".mjs": "application/javascript; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".json": "application/json; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".htm": "text/html; charset=utf-8",
}

WORKSPACE_FIELDS = (
    "workspace_id",
    "name",
    "status",
    "description",
    "priority",
    "session_count",
    "created_at",
    "updated_at",
)

TASK_FIELDS = (
    "task_id",
    "workspace_id",
    "title",
    "status",
    "priority",
    "depends_on",
    "order",
    "seq",
    "created_at",
    "updated_at",
)

SNAPSHOT_NOTE = (
    "Open status is metadata only; live harness assignments are unavailable "
    "from this read-only snapshot bridge."
)


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def load_savant_api_key() -> str:
    env_key = os.environ.get("SAVANT_API_KEY", "").strip()
    if env_key:
        return env_key
    env_path = pathlib.Path.home() / ".hermes" / ".env"
    if env_path.is_file():
        try:
            for raw_line in env_path.read_text(encoding="utf-8").splitlines():
                line = raw_line.strip()
                if not line or line.startswith("#"):
                    continue
                if line.startswith("SAVANT_API_KEY="):
                    val = line.split("=", 1)[1].strip()
                    if len(val) >= 2 and val[0] == val[-1] and val[0] in ('"', "'"):
                        val = val[1:-1]
                    return val.strip()
        except OSError:
            return ""
    return ""


def validate_bind_host(host: str) -> str:
    normalized = host.strip().lower()
    if normalized not in ALLOWED_BIND_HOSTS:
        raise ValueError(
            f"Refusing non-loopback --host {host!r}; allowed: 127.0.0.1, localhost, ::1"
        )
    return normalized


def validate_savant_url(raw_url: str) -> str:
    parsed = urllib.parse.urlsplit(raw_url.strip())
    scheme = parsed.scheme.lower()
    hostname = (parsed.hostname or "").lower()
    if scheme not in ALLOWED_SAVANT_SCHEMES:
        raise ValueError(f"Unsupported --savant-url scheme {parsed.scheme!r}; expected http or https")
    if parsed.username or parsed.password:
        raise ValueError("--savant-url must not embed credentials")
    if hostname not in ALLOWED_SAVANT_HOSTS:
        raise ValueError(
            f"Disallowed --savant-url host {parsed.hostname!r}; "
            "allowed: 127.0.0.1, localhost, ::1, 100.70.25.125"
        )
    base_path = parsed.path.rstrip("/")
    return f"{scheme}://{parsed.netloc}{base_path}"


def sanitize_workspace(raw: object) -> dict[str, object] | None:
    if not isinstance(raw, dict):
        return None
    item: dict[str, object] = {}
    for field in WORKSPACE_FIELDS:
        val = raw.get(field)
        if field == "description":
            item[field] = "" if val is None else str(val)[:400]
        else:
            item[field] = val
    return item


def sanitize_task(raw: object) -> dict[str, object] | None:
    if not isinstance(raw, dict):
        return None
    item: dict[str, object] = {}
    for field in TASK_FIELDS:
        val = raw.get(field)
        if field == "depends_on":
            if isinstance(val, list):
                item[field] = [
                    str(dep)
                    for dep in val
                    if isinstance(dep, (str, int)) and str(dep)
                ]
            else:
                item[field] = []
        else:
            item[field] = val
    return item


class SavantUpstreamError(Exception):
    """Sanitized upstream Savant error safe to surface in 503 JSON."""


def fetch_savant_json(savant_base_url: str, path: str, api_key: str, timeout_s: float = 5.0) -> list[object]:
    url = f"{savant_base_url}{path}"
    headers = {
        "X-App-Name": "savant-quorum",
        "Accept": "application/json",
    }
    if api_key:
        headers["X-API-Key"] = api_key
    req = urllib.request.Request(url, method="GET", headers=headers)
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try:
        with opener.open(req, timeout=timeout_s) as resp:
            if resp.status != 200:
                raise SavantUpstreamError(f"Savant upstream returned HTTP {resp.status}")
            payload = resp.read().decode("utf-8")
    except urllib.error.HTTPError as exc:
        raise SavantUpstreamError(f"Savant upstream returned HTTP {exc.code}") from None
    except urllib.error.URLError as exc:
        reason = exc.reason
        if isinstance(reason, (TimeoutError, socket.timeout)):
            raise SavantUpstreamError("Savant upstream request timed out") from None
        raise SavantUpstreamError("Savant upstream unreachable") from None
    except (TimeoutError, socket.timeout):
        raise SavantUpstreamError("Savant upstream request timed out") from None
    except OSError:
        raise SavantUpstreamError("Savant upstream connection failed") from None

    try:
        parsed = json.loads(payload)
    except (ValueError, TypeError):
        raise SavantUpstreamError("Savant upstream returned invalid JSON") from None

    if not isinstance(parsed, list):
        raise SavantUpstreamError("Savant upstream returned unexpected JSON shape")
    return parsed


def build_savant_snapshot(savant_base_url: str, api_key: str) -> tuple[int, dict[str, object]]:
    fetched_at = utc_now_iso()
    try:
        raw_workspaces = fetch_savant_json(savant_base_url, "/api/workspaces", api_key)
        raw_tasks = fetch_savant_json(savant_base_url, "/api/tasks", api_key)
    except SavantUpstreamError as exc:
        return HTTPStatus.SERVICE_UNAVAILABLE, {
            "status": "unavailable",
            "source": "savant_live_snapshot",
            "metadata_only": True,
            "read_only": True,
            "fetched_at": fetched_at,
            "error": str(exc),
        }

    workspaces = [w for raw in raw_workspaces if (w := sanitize_workspace(raw)) is not None]
    tasks = [t for raw in raw_tasks if (t := sanitize_task(raw)) is not None]

    workspaces_open = sum(
        1 for w in workspaces if str(w.get("status") or "").strip().lower() == "open"
    )
    dependency_edges = sum(
        len(deps) for t in tasks if isinstance((deps := t.get("depends_on")), list)
    )

    return HTTPStatus.OK, {
        "status": "ok",
        "source": "savant_live_snapshot",
        "metadata_only": True,
        "read_only": True,
        "note": SNAPSHOT_NOTE,
        "fetched_at": fetched_at,
        "summary": {
            "workspaces_total": len(workspaces),
            "workspaces_open": workspaces_open,
            "tasks_total": len(tasks),
            "dependency_edges": dependency_edges,
        },
        "workspaces": workspaces,
        "tasks": tasks,
    }


def resolve_static_path(raw_url_path: str) -> tuple[int, pathlib.Path | None]:
    decoded = urllib.parse.unquote(raw_url_path)
    if "\x00" in decoded or "\\" in decoded:
        return HTTPStatus.FORBIDDEN, None

    parts = [part for part in decoded.split("/") if part]
    for part in parts:
        if part == ".." or (part.startswith(".") and part != "."):
            return HTTPStatus.FORBIDDEN, None

    clean_parts = [part for part in parts if part != "."]
    if not clean_parts:
        candidate = ROOT_DIR / "index.html"
    else:
        candidate = ROOT_DIR.joinpath(*clean_parts)

    try:
        resolved = candidate.resolve(strict=True)
    except OSError:
        return HTTPStatus.NOT_FOUND, None

    if not resolved.is_relative_to(ROOT_DIR):
        return HTTPStatus.FORBIDDEN, None

    rel_parts = resolved.relative_to(ROOT_DIR).parts
    allowed_extensions = {
        "assets": {".css", ".woff", ".woff2", ".svg", ".png", ".jpg", ".jpeg", ".glb"},
        "styles": {".css"},
        "js": {".js", ".mjs"},
        "shaders": {".glsl"},
    }
    if any(part.startswith(".") for part in rel_parts):
        return HTTPStatus.FORBIDDEN, None
    if rel_parts not in {
        ("index.html",),
        ("vendor", "three.module.min.js"),
        ("vendor", "three.core.min.js"),
        ("vendor", "OrbitControls.js"),
    } and (
        len(rel_parts) < 2 or resolved.suffix.lower() not in allowed_extensions.get(rel_parts[0], set())
    ):
        return HTTPStatus.FORBIDDEN, None
    if not resolved.is_file():
        return HTTPStatus.NOT_FOUND, None

    return HTTPStatus.OK, resolved


def content_type_for(path: pathlib.Path) -> str:
    ext = path.suffix.lower()
    if ext in MIME_OVERRIDES:
        return MIME_OVERRIDES[ext]
    guessed, _ = mimetypes.guess_type(str(path))
    return guessed or "application/octet-stream"


class BridgeHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True

    def __init__(
        self,
        server_address: tuple[str, int],
        RequestHandlerClass: type[BaseHTTPRequestHandler],
        savant_url: str,
        api_key: str,
    ) -> None:
        self.savant_url = savant_url
        self.api_key = api_key
        super().__init__(server_address, RequestHandlerClass)
        port = self.server_address[1]
        self.allowed_origins = frozenset(
            {
                f"http://127.0.0.1:{port}",
                f"http://localhost:{port}",
                f"http://[::1]:{port}",
            }
        )


class BridgeRequestHandler(BaseHTTPRequestHandler):
    server_version = "VetaOS-Bridge/1.0"
    sys_version = ""

    def parse_request(self) -> bool:
        if not super().parse_request():
            return False
        port = self.server.server_address[1]
        hosts = self.headers.get_all("Host", [])
        allowed = {f"{name}:{port}" for name in ("localhost", "127.0.0.1", "[::1]")}
        if port == 80:
            allowed.update(("localhost", "127.0.0.1", "[::1]"))
        if len(hosts) != 1 or hosts[0].lower() not in allowed:
            self.send_error(HTTPStatus.FORBIDDEN, "Host not allowed")
            return False
        return True

    def log_message(self, format: str, *args: object) -> None:
        # Suppress default stderr request noise while keeping startup/error output clean.
        return

    def _send_json(
        self,
        status: int,
        payload: dict[str, object],
        *,
        head_only: bool = False,
        extra_headers: dict[str, str] | None = None,
    ) -> None:
        body = json.dumps(payload, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
        try:
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Vary", "Origin")
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            if extra_headers:
                for key, val in extra_headers.items():
                    self.send_header(key, val)
            self.end_headers()
            if not head_only:
                self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def _is_api_path(self, path: str) -> bool:
        return path == "/api" or path.startswith("/api/")

    def _check_api_origin(self) -> bool:
        origins = self.headers.get_all("Origin", [])
        if not origins:
            return True
        if len(origins) == 1 and origins[0].strip().lower() in self.server.allowed_origins:  # type: ignore[attr-defined]
            return True
        self._send_json(
            HTTPStatus.FORBIDDEN,
            {"status": "forbidden", "error": "Origin not allowed"},
            head_only=(self.command == "HEAD"),
        )
        return False

    def _handle_read(self, *, head_only: bool) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path

        if self._is_api_path(path):
            if not self._check_api_origin():
                return
            if path == "/api/health":
                self._send_json(
                    HTTPStatus.OK,
                    {"status": "ok", "read_only": True},
                    head_only=head_only,
                )
                return
            if path == "/api/savant/snapshot":
                status, payload = build_savant_snapshot(
                    self.server.savant_url,  # type: ignore[attr-defined]
                    self.server.api_key,  # type: ignore[attr-defined]
                )
                self._send_json(status, payload, head_only=head_only)
                return
            self._send_json(
                HTTPStatus.NOT_FOUND,
                {"status": "not_found", "error": "Unknown API endpoint"},
                head_only=head_only,
            )
            return

        status, resolved = resolve_static_path(path)
        if status != HTTPStatus.OK or resolved is None:
            msg = "Forbidden" if status == HTTPStatus.FORBIDDEN else "Not Found"
            self._send_json(
                status,
                {"status": "error", "error": msg},
                head_only=head_only,
            )
            return

        try:
            data = resolved.read_bytes()
        except OSError:
            self._send_json(
                HTTPStatus.NOT_FOUND,
                {"status": "error", "error": "Not Found"},
                head_only=head_only,
            )
            return

        try:
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", content_type_for(resolved))
            self.send_header("Content-Length", str(len(data)))
            self.send_header("X-Content-Type-Options", "nosniff")
            self.end_headers()
            if not head_only:
                self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def _handle_disallowed_method(self) -> None:
        path = urllib.parse.urlsplit(self.path).path
        if self._is_api_path(path) and not self._check_api_origin():
            return
        self._send_json(
            HTTPStatus.METHOD_NOT_ALLOWED,
            {"status": "method_not_allowed", "error": "Read-only server: only GET and HEAD are allowed"},
            extra_headers={"Allow": "GET, HEAD"},
        )

    def do_GET(self) -> None:
        self._handle_read(head_only=False)

    def do_HEAD(self) -> None:
        self._handle_read(head_only=True)

    def do_POST(self) -> None:
        self._handle_disallowed_method()

    def do_PUT(self) -> None:
        self._handle_disallowed_method()

    def do_DELETE(self) -> None:
        self._handle_disallowed_method()

    def do_PATCH(self) -> None:
        self._handle_disallowed_method()

    def do_OPTIONS(self) -> None:
        self._handle_disallowed_method()


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="VetaOS V3 loopback-only static server and read-only Savant snapshot bridge."
    )
    parser.add_argument("--host", default="127.0.0.1", help="Loopback host (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8474, help="Listening port (default: 8474)")
    parser.add_argument(
        "--savant-url",
        default="http://127.0.0.1:8090",
        help="Upstream Savant base URL (default: http://127.0.0.1:8090)",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    try:
        host = validate_bind_host(args.host)
        savant_url = validate_savant_url(args.savant_url)
        if not (1 <= args.port <= 65535):
            raise ValueError(f"Invalid --port {args.port}; expected 1..65535")
    except ValueError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2

    api_key = load_savant_api_key()

    class ConfiguredBridgeServer(BridgeHTTPServer):
        address_family = socket.AF_INET6 if host == "::1" else socket.AF_INET

    try:
        httpd = ConfiguredBridgeServer((host, args.port), BridgeRequestHandler, savant_url, api_key)
    except OSError as exc:
        print(f"error: failed to bind {host}:{args.port}: {exc}", file=sys.stderr)
        return 1

    def _on_signal(signum: int, _frame: object) -> None:
        raise KeyboardInterrupt

    signal.signal(signal.SIGTERM, _on_signal)
    signal.signal(signal.SIGINT, _on_signal)

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()

    return 0


if __name__ == "__main__":
    sys.exit(main())
