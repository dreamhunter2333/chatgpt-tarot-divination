import json
import unittest

from src.config import Settings


class TestApiPresetsConfig(unittest.TestCase):
    def test_default_two_presets_generated(self):
        cfg = Settings(
            _env_file=None,
            default_api_base="https://relay.example.com/v1",
            default_model="gpt-5.6-terra",
            model_list="claude-sonnet-4, gemini-2.5-pro, gpt-5.6-terra",
            purchase_url="https://buy1.example.com",
            purchase_url_list="备用通道|https://buy2.example.com, javascript:alert(1)",
        )
        presets = cfg.get_api_presets()
        self.assertEqual([p.id for p in presets], ["default", "openai"])
        self.assertEqual(presets[0].api_base, "https://relay.example.com/v1")
        self.assertEqual(
            presets[0].models,
            ["gpt-5.6-terra", "claude-sonnet-4", "gemini-2.5-pro"],
        )
        self.assertEqual(
            [(l.label, l.url) for l in presets[0].purchase_urls],
            [
                ("获取 API KEY", "https://buy1.example.com"),
                ("备用通道", "https://buy2.example.com"),
            ],
        )
        self.assertEqual(presets[1].name, "OpenAI")
        self.assertEqual(presets[1].api_base, "https://api.openai.com/v1")
        self.assertIn("gpt-4o-mini", presets[1].models)

    def test_json_api_presets_override_and_sanitization(self):
        raw_presets = json.dumps(
            [
                {
                    "id": "sponsor",
                    "name": "合作通道",
                    "api_base": "https://sponsor.example.com/v1",
                    "default_model": "claude-4",
                    "models": ["claude-4", "gpt-5"],
                    "purchase_urls": [
                        {"label": "通道A", "url": "https://a.example.com"},
                        {"label": "非法", "url": "javascript:void(0)"},
                    ],
                    "api_style": "messages",
                },
                {
                    "id": "openai",
                    "name": "OpenAI",
                    "api_base": "https://api.openai.com/v1",
                    "models": ["gpt-4o-mini"],
                    "purchase_url": "https://platform.openai.com/api-keys",
                },
                {
                    "id": "bad",
                    "name": "Bad",
                    "api_base": "ftp://invalid.example.com",
                },
            ]
        )
        cfg = Settings(_env_file=None, api_presets=raw_presets)
        presets = cfg.get_api_presets()
        self.assertEqual([p.id for p in presets], ["sponsor", "openai"])
        self.assertEqual(presets[0].api_style, "messages")
        self.assertEqual(len(presets[0].purchase_urls), 1)
        self.assertEqual(presets[0].purchase_urls[0].url, "https://a.example.com")
        self.assertEqual(cfg.get_model_list(presets), ["claude-4", "gpt-5", "gpt-4o-mini"])
        self.assertEqual(len(cfg.get_purchase_urls(presets)), 2)

    def test_invalid_api_presets_json_falls_back(self):
        cfg = Settings(_env_file=None, api_presets="{not-json")
        presets = cfg.get_api_presets()
        self.assertEqual([p.id for p in presets], ["default", "openai"])


if __name__ == "__main__":
    unittest.main()
