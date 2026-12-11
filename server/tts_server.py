"""Local-only Qwen speech bridge. Python 3.9+, standard library only."""
import argparse
import getpass
import hashlib
import ipaddress
import json
import os
from pathlib import Path
import re
import socket
import ssl
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import Request, build_opener, HTTPRedirectHandler, HTTPSHandler
from urllib.error import HTTPError, URLError
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
API_PATH = "/api/v1/services/audio/tts/SpeechSynthesizer"
ENDPOINTS = {"token-plan": "https://token-plan.maas.qianwenaiapi.com" + API_PATH,
             "payg": "https://maas.qianwenaiapi.com" + API_PATH}
KEY_ENV = {"token-plan": ("QWEN_TOKEN_PLAN_KEY", "ANTHROPIC_AUTH_TOKEN"),
           "payg": ("QWEN_API_KEY",)}
MAX_AUDIO = 25 * 1024 * 1024

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def keys_from_env():
    return {p: next((os.environ[k].strip() for k in names if os.environ.get(k, "").strip()), "") for p, names in KEY_ENV.items()}

def validated(payload):
    if not isinstance(payload, dict):
        raise ValueError("请求格式无效")
    provider = payload.get("provider")
    if provider not in ENDPOINTS:
        raise ValueError("不支持的接口类型")
    model, voice, text = (payload.get(k) for k in ("model", "voice", "text"))
    if not all(isinstance(v, str) for v in (model, voice, text)):
        raise ValueError("模型、音色及文本必须为字符串")
    model, voice, text = model.strip(), voice.strip(), text.strip()
    if not re.fullmatch(r"qwen-audio-[A-Za-z0-9._-]{1,80}", model):
        raise ValueError("当前仅支持 Qwen-Audio-TTS 模型")
    if not re.fullmatch(r"[A-Za-z0-9_.-]{1,100}", voice):
        raise ValueError("音色 ID 无效")
    if not 1 <= len(text) <= 1200:
        raise ValueError("单段文本须为 1 至 1200 字")
    return provider, {"model": model, "input": {"text": text, "voice": voice, "format": "mp3", "sample_rate": 22050}}

def audio_url(value):
    parsed = urlparse(value)
    # The platform's response example uses HTTP for this OSS bucket.
    # Keep the signed path and query while retrieving it over HTTPS.
    if parsed.scheme == "http" and parsed.netloc == "dashscope-result-bj.oss-cn-beijing.aliyuncs.com":
        parsed = parsed._replace(scheme="https")
        value = parsed.geturl()
    if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password or parsed.port not in (None, 443):
        raise ValueError("供应商返回了无效音频地址")
    # Only public HTTPS targets, no local/private destinations or redirects.
    for item in socket.getaddrinfo(parsed.hostname, 443, type=socket.SOCK_STREAM):
        if not ipaddress.ip_address(item[4][0]).is_global:
            raise ValueError("供应商返回了非公网音频地址")
    return value

def vendor_tls_context():
    paths = ssl.get_default_verify_paths()
    if sys.platform == "darwin" and not (paths.cafile or paths.capath) and Path("/etc/ssl/cert.pem").is_file():
        return ssl.create_default_context(cafile="/etc/ssl/cert.pem")
    return ssl.create_default_context()

def vendor_synthesize(endpoint, key, payload):
    opener = build_opener(NoRedirect(), HTTPSHandler(context=vendor_tls_context()))
    req = Request(endpoint, data=json.dumps(payload, ensure_ascii=False).encode(),
                  headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"}, method="POST")
    phase = "千问合成接口"
    try:
        with opener.open(req, timeout=90) as response:
            result = json.loads(response.read(1024 * 1024))
        url = audio_url(result["output"]["audio"]["url"])
        # Do not forward the API key to the signed audio URL.
        phase = "千问音频下载"
        with opener.open(Request(url), timeout=90) as response:
            audio = response.read(MAX_AUDIO + 1)
    except HTTPError as e:
        raise RuntimeError(phase + "返回 HTTP " + str(e.code)) from None
    except (URLError, OSError) as e:
        detail = e.reason if isinstance(e, URLError) else e
        if isinstance(detail, ssl.SSLCertVerificationError):
            raise RuntimeError(phase + "的 TLS 证书验证失败") from None
        raise RuntimeError(phase + "连接失败，请检查网络") from None
    except (KeyError, TypeError, ValueError):
        raise RuntimeError("千问未返回有效音频，请检查模型、音色和接口权限") from None
    if not audio or len(audio) > MAX_AUDIO:
        raise RuntimeError("音频为空或超过 25MB")
    if not (audio.startswith(b"ID3") or (len(audio) > 2 and audio[0] == 255 and audio[1] & 224 == 224)):
        raise RuntimeError("供应商未返回请求的 MP3 格式")
    return audio

class TTS:
    def __init__(self, keys, cache, vendor=vendor_synthesize):
        self.keys, self.cache, self.vendor = keys, Path(cache), vendor
        self.lock = threading.Lock()

    def status(self):
        return {"configured": {p: bool(self.keys.get(p)) for p in ENDPOINTS}}

    def configure(self, value):
        if not isinstance(value, dict):
            raise ValueError("请求格式无效")
        provider, key = value.get("provider"), value.get("key")
        if not isinstance(provider, str) or provider not in ENDPOINTS or not isinstance(key, str) or not 1 <= len(key) <= 4096 or any(ord(c) < 33 or ord(c) > 126 for c in key):
            raise ValueError("接口或密钥格式无效")
        with self.lock:
            self.keys[provider] = key
        return self.status()

    def synthesize(self, value):
        provider, body = validated(value)
        key = self.keys.get(provider)
        if not key:
            raise ValueError("该接口未配置密钥，请检查本地环境变量")
        fingerprint = hashlib.sha256(json.dumps([provider, body], sort_keys=True, ensure_ascii=False).encode()).hexdigest()
        target = self.cache / (fingerprint + ".mp3")
        # Serialize requests to avoid paying twice for identical concurrent requests.
        with self.lock:
            if target.is_file() and target.stat().st_size > 0:
                return target.read_bytes(), True
            data = self.vendor(ENDPOINTS[provider], key, body)
            self.cache.mkdir(parents=True, exist_ok=True)
            tmp = target.with_suffix(".tmp")
            tmp.write_bytes(data)
            tmp.replace(target)
            return data, False

def handler_for(service, directory, port):
    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(directory), **kwargs)

        def valid_host(self):
            return self.headers.get("Host") in ("127.0.0.1:" + str(port), "localhost:" + str(port))

        def send_bytes(self, status, data, mime, extra=None):
            self.send_response(status)
            self.send_header("Content-Type", mime)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            for k, v in (extra or {}).items():
                self.send_header(k, v)
            self.end_headers()
            try:
                self.wfile.write(data)
            except (BrokenPipeError, ConnectionResetError):
                pass

        def send_json(self, status, value):
            self.send_bytes(status, json.dumps(value, ensure_ascii=False).encode(), "application/json; charset=utf-8")

        def do_GET(self):
            if not self.valid_host():
                return self.send_json(403, {"error": "仅允许本机访问"})
            if self.path == "/api/tts/status":
                return self.send_json(200, service.status())
            if self.path.startswith("/api/"):
                return self.send_json(404, {"error": "未知接口"})
            return super().do_GET()

        def do_POST(self):
            origin = self.headers.get("Origin")
            if not self.valid_host() or origin != "http://" + self.headers.get("Host", ""):
                return self.send_json(403, {"error": "仅允许本机工作台同源请求"})
            if self.path not in ("/api/tts/synthesize", "/api/tts/configure"):
                return self.send_json(404, {"error": "未知接口"})
            if self.headers.get_content_type() != "application/json":
                return self.send_json(415, {"error": "需要 JSON 请求"})
            try:
                length = int(self.headers.get("Content-Length", "0"))
                if not 1 <= length <= 16384:
                    raise ValueError("请求长度无效")
                payload = json.loads(self.rfile.read(length))
                if self.path == '/api/tts/configure':
                    return self.send_json(200, service.configure(payload))
                audio, cached = service.synthesize(payload)
                self.send_bytes(200, audio, "audio/mpeg", {"X-TTS-Cache": "hit" if cached else "miss"})
            except (ValueError, UnicodeError) as e:
                self.send_json(400, {"error": str(e) if not isinstance(e, json.JSONDecodeError) else "JSON 请求无效"})
            except RuntimeError as e:
                self.send_json(502, {"error": str(e)})
            except Exception:
                self.send_json(500, {"error": "本地合成或缓存失败，请检查磁盘权限"})
    return Handler

def main():
    parser = argparse.ArgumentParser(description="AI Awards local TTS studio")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--provider", choices=ENDPOINTS, default="token-plan")
    parser.add_argument("--ask-key", action="store_true", help="Interactively enter a key without saving it")
    args = parser.parse_args()
    dist = ROOT / "dist"
    if not (dist / "index.html").is_file():
        parser.error("请先运行 npm install 和 npm run build")
    keys = keys_from_env()
    if args.ask_key:
        keys[args.provider] = getpass.getpass("Qwen API Key (仅本次进程): ").strip()
    service = TTS(keys, ROOT / ".tts-cache")
    server = ThreadingHTTPServer(("127.0.0.1", args.port), handler_for(service, dist, args.port))
    print("Local studio: http://127.0.0.1:" + str(args.port), flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()

if __name__ == "__main__":
    main()
