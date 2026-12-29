import json
import unittest

from src.config import Settings


class TestApiPresetsConfig(unittest.TestCase):
    def test_default_two_presets_generated_with_model_protocol_linking(self):
        cfg = Settings(
            _env_file=None,
            default_api_base="https://relay.example.com/v1",
            default_model="gpt-5.6-terra",
            model_list="gpt-5.6-terra:responses, claude-sonnet-4, o4-mini, ollama/llama3:8b",
            purchase_url="https://buy.example.com",
        )
        presets = cfg.get_api_presets()
        self.assertEqual([p.id for p in presets], ["default", "openai"])
        self.assertEqual(presets[0].api_base, "https://relay.example.com/v1")
        self.assertEqual(
            [(m.model, m.api_style) for m in presets[0].model_options],
            [
                ("gpt-5.6-terra", "responses"),
                ("claude-sonnet-4", "messages"),
                ("o4-mini", "responses"),
                ("ollama/llama3:8b", "chat"),
            ],
        )
        self.assertEqual(presets[0].purchase_url, "https://buy.example.com")
        self.assertEqual(presets[1].api_base, "https://api.openai.com/v1")
        self.assertEqual(presets[1].purchase_url, "https://platform.openai.com/api-keys")
        self.assertIn(("o4-mini", "responses"), [(m.model, m.api_style) for m in presets[1].model_options])

    def test_model_list_supports_json_array_of_strings_and_objects(self):
        cfg = Settings(
            _env_file=None,
            default_api_base="https://relay.example.com/v1",
            default_model="gpt-5.6-terra",
            model_list=json.dumps(
                [
                    {"model": "gpt-5.6-terra", "api_style": "responses"},
                    {"model": "claude-opus-4", "api_style": "messages"},
                    "gemini-2.5-pro",
                ]
            ),
        )
        presets = cfg.get_api_presets()
        self.assertEqual(
            [(m.model, m.api_style) for m in presets[0].model_options],
            [
                ("gpt-5.6-terra", "responses"),
                ("claude-opus-4", "messages"),
                ("gemini-2.5-pro", "chat"),
            ],
        )

    def test_same_default_and_openai_url_deduplicated(self):
        cfg = Settings(
            _env_file=None,
            default_api_base="https://api.openai.com/v1",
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
                    "models": [
                        {"model": "claude-4", "api_style": "messages"},
                        {"model": "gpt-5", "api_style": "responses"},
                    ],
                    "purchase_url": "https://a.example.com",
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
        self.assertEqual(
            [(m.model, m.api_style) for m in presets[0].model_options],
            [("claude-4", "messages"), ("gpt-5", "responses")],
        )
        self.assertEqual(presets[1].purchase_url, "")
        self.assertEqual(cfg.get_model_list(presets), ["claude-4", "gpt-5", "gpt-4o-mini"])

    def test_invalid_default_api_base_is_skipped_not_substituted(self):
        cfg = Settings(
            _env_file=None,
            default_api_base="https://user:secret@relay.example.com/v1",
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
