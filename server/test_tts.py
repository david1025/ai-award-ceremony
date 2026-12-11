import tempfile
import unittest
from pathlib import Path
from tts_server import TTS, ENDPOINTS, validated

class TTSTest(unittest.TestCase):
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
