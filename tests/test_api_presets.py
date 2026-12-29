import json
import unittest

from src.config import Settings


class TestApiPresetsConfig(unittest.TestCase):
    def test_default_two_presets_generated_with_1_to_1_purchase_url(self):
        cfg = Settings(
            _env_file=None,
            default_api_base="https://relay.example.com/v1",
            default_model="gpt-5.6-terra",
            model_list="claude-sonnet-4, gemini-2.5-pro, gpt-5.6-terra",
            purchase_url="https://buy.example.com",
            openai_purchase_url="https://platform.openai.com/api-keys",
        )
        presets = cfg.get_api_presets()
        self.assertEqual([p.id for p in presets], ["default", "openai"])
        self.assertEqual(presets[0].api_base, "https://relay.example.com/v1")
        self.assertEqual(
            presets[0].models,
            ["gpt-5.6-terra", "claude-sonnet-4", "gemini-2.5-pro"],
        )
        self.assertEqual(presets[0].purchase_url, "https://buy.example.com")
        self.assertEqual(presets[1].api_base, "https://api.openai.com/v1")
        self.assertEqual(presets[1].purchase_url, "https://platform.openai.com/api-keys")
        self.assertIn("gpt-4o-mini", presets[1].models)

    def test_same_default_and_openai_url_deduplicated(self):
        cfg = Settings(
            _env_file=None,
            default_api_base="https://api.openai.com/v1",
            openai_api_base="https://api.openai.com/v1",
        )
        presets = cfg.get_api_presets()
        self.assertEqual(len(presets), 1)
        self.assertEqual(presets[0].api_base, "https://api.openai.com/v1")

    def test_json_api_presets_override_and_sanitization(self):
        raw_presets = json.dumps(
            [
                {
                    "id": "sponsor",
                    "api_base": "https://sponsor.example.com/v1",
                    "default_model": "claude-4",
                    "models": ["claude-4", "gpt-5"],
                    "purchase_url": "https://a.example.com",
                    "api_style": "messages",
                },
                {
                    "id": "openai",
                    "api_base": "https://api.openai.com/v1",
                    "models": ["gpt-4o-mini"],
                    "purchase_url": "javascript:void(0)",
                },
                {
                    "id": "leaked_creds",
                    "api_base": "https://user:secret@relay.example.com/v1",
                },
                {
                    "id": "bad",
                    "api_base": "ftp://invalid.example.com",
                },
            ]
        )
        cfg = Settings(_env_file=None, api_presets=raw_presets)
        presets = cfg.get_api_presets()
        self.assertEqual([p.id for p in presets], ["sponsor", "openai"])
        self.assertEqual(presets[0].purchase_url, "https://a.example.com")
        self.assertEqual(presets[1].purchase_url, "")
        self.assertEqual(cfg.get_model_list(presets), ["claude-4", "gpt-5", "gpt-4o-mini"])

    def test_invalid_default_api_base_is_skipped_not_substituted(self):
        cfg = Settings(
            _env_file=None,
            default_api_base="https://user:secret@relay.example.com/v1",
            openai_api_base="https://api.openai.com/v1",
        )
        presets = cfg.get_api_presets()
        self.assertEqual([p.id for p in presets], ["openai"])
        self.assertEqual(presets[0].api_base, "https://api.openai.com/v1")

    def test_invalid_api_presets_json_falls_back(self):
        cfg = Settings(_env_file=None, api_presets="{not-json")
        presets = cfg.get_api_presets()
        self.assertEqual(len(presets), 1)
        self.assertEqual(presets[0].api_base, "https://api.openai.com/v1")


if __name__ == "__main__":
    unittest.main()
