import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path
from types import SimpleNamespace
from tts_server import TTS, ENDPOINTS, audio_url, validated, vendor_tls_context

class TTSTest(unittest.TestCase):
    def test_mac_uses_system_cas_when_python_has_no_default_bundle(self):
        with patch("tts_server.sys.platform", "darwin"), \
             patch("tts_server.ssl.get_default_verify_paths", return_value=SimpleNamespace(cafile=None, capath=None)), \
             patch("tts_server.Path.is_file", return_value=True), \
             patch("tts_server.ssl.create_default_context") as context:
            self.assertIs(vendor_tls_context(), context.return_value)
            context.assert_called_once_with(cafile="/etc/ssl/cert.pem")

    def test_documented_audio_bucket_uses_https_with_signed_query_intact(self):
        url = "http://dashscope-result-bj.oss-cn-beijing.aliyuncs.com/test.mp3?a=%2F%2b&signature=test"
        addr = (None, None, None, None, ("8.8.8.8", 443))
        with patch("tts_server.socket.getaddrinfo", return_value=[addr]):
            self.assertEqual(audio_url(url), "https" + url[4:])
            with self.assertRaises(ValueError):
                audio_url("http://example.org/test.mp3")
        with patch("tts_server.socket.getaddrinfo", return_value=[(None, None, None, None, ("127.0.0.1", 443))]):
            with self.assertRaises(ValueError):
                audio_url(url)

    def test_cache_and_provider_separation(self):
        calls = []
        def fake(url, key, body):
            calls.append((url, key, body))
            return b"ID3mock"
        with tempfile.TemporaryDirectory() as temp:
            svc = TTS({"token-plan": "secret1", "payg": "secret2"}, Path(temp), fake)
            base = {"provider": "token-plan", "model": "qwen-audio-3.0-tts-plus", "voice": "longanhuan_v3.6", "text": "欢迎来到年度盛典"}
            self.assertEqual(svc.synthesize(base), (b"ID3mock", False))
            self.assertEqual(svc.synthesize(base), (b"ID3mock", True))
            self.assertEqual(len(calls), 1)
            self.assertEqual(calls[0][0], ENDPOINTS["token-plan"])
            self.assertEqual(calls[0][2]["input"]["format"], "mp3")
            self.assertEqual(svc.synthesize(dict(base, provider="payg"))[1], False)
            self.assertEqual(svc.synthesize(dict(base, text="新旁白"))[1], False)
            self.assertEqual(svc.synthesize(dict(base, voice="another_voice"))[1], False)
            self.assertEqual(len(calls), 4)
            self.assertEqual(svc.status(), {"configured": {"token-plan": True, "payg": True}})
    def test_validation_and_missing_key(self):
        good = {"provider": "token-plan", "model": "qwen-audio-3.0-tts-plus", "voice": "longanhuan_v3.6", "text": "测试"}
        for bad in [None, [], dict(good, provider="other"), dict(good, text=""), dict(good, text="a"*1201), dict(good, model="bad"), dict(good, voice="a/b")]:
            with self.assertRaises(ValueError):
                validated(bad)
        with tempfile.TemporaryDirectory() as temp:
            with self.assertRaises(ValueError):
                TTS({}, temp).synthesize(good)

if __name__ == "__main__":
    unittest.main()


class ConfigureKeyTest(unittest.TestCase):
    def test_session_key(self):
        import tempfile
        from tts_server import TTS
        with tempfile.TemporaryDirectory() as cache:
            service = TTS({}, cache)
            self.assertTrue(service.configure({'provider':'token-plan','key':'test-session-key'})['configured']['token-plan'])
            self.assertNotIn('test-session-key', str(service.status()))
            with self.assertRaises(ValueError):
                service.configure({'provider':'payg','key':'bad\nkey'})
