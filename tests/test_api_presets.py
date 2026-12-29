import json
import unittest

from src.config import Settings


class TestApiPresetsConfig(unittest.TestCase):
    def test_default_two_presets_generated_from_legacy_env(self):
        cfg = Settings(
            _env_file=None,
            default_api_base="https://relay.example.com/v1",
            default_model="gpt-5.6-terra",
            api_style="responses",
            purchase_url="https://buy.example.com",
        )
        presets = cfg.get_api_presets()
        self.assertEqual([p.id for p in presets], ["default", "openai"])
        self.assertEqual(presets[0].api_base, "https://relay.example.com/v1")
        self.assertEqual(
            [(m.model, m.api_style) for m in presets[0].model_options],
            [("gpt-5.6-terra", "responses")],
        )
        self.assertEqual(presets[0].purchase_url, "https://buy.example.com")
        self.assertEqual(presets[1].api_base, "https://api.openai.com/v1")
        self.assertEqual(presets[1].purchase_url, "https://platform.openai.com/api-keys")
        self.assertIn(("o4-mini", "responses"), [(m.model, m.api_style) for m in presets[1].model_options])

    def test_list_of_dicts_api_presets_inherits_model_list(self):
        cfg = Settings(
            _env_file=None,
            default_model="gpt-5.6-terra",
            model_list=[
                {"model": "gpt-5.6-terra", "api_style": "chat"},
                {"model": "claude-sonnet-4", "api_style": "messages"},
            ],
            api_presets=[
                {
                    "api_base": "https://relay.example.com/v1",
                    "purchase_url": "https://buy.example.com",
                },
                {
                    "url": "https://api.openai.com/v1",
                    "purchase_url": "https://platform.openai.com/api-keys",
                },
            ],
        )
        presets = cfg.get_api_presets()
        self.assertEqual(
            [(p.api_base, p.purchase_url) for p in presets],
            [
                ("https://relay.example.com/v1", "https://buy.example.com"),
                ("https://api.openai.com/v1", "https://platform.openai.com/api-keys"),
            ],
        )
        self.assertEqual(
            [(m.model, m.api_style) for m in presets[0].model_options],
            [("gpt-5.6-terra", "chat"), ("claude-sonnet-4", "messages")],
        )
        self.assertIn(("o4-mini", "responses"), [(m.model, m.api_style) for m in presets[1].model_options])

    def test_dict_model_list_and_api_presets_separate_vars(self):
        cfg = Settings(
            _env_file=None,
            default_model="gpt-5.6-terra",
            model_list={
                "gpt-5.6-terra": "responses",
                "claude-sonnet-4": "messages",
                "gemini-2.5-pro": "chat",
            },
            api_presets={
                "https://relay.example.com/v1": "https://buy.example.com",
                "https://api.openai.com/v1": "https://platform.openai.com/api-keys",
                "https://user:pass@bad.example.com/v1": "https://evil.example.com",
            },
        )
        presets = cfg.get_api_presets()
        self.assertEqual(
            [(p.api_base, p.purchase_url) for p in presets],
            [
                ("https://relay.example.com/v1", "https://buy.example.com"),
                ("https://api.openai.com/v1", "https://platform.openai.com/api-keys"),
            ],
        )
        self.assertEqual(
            [(m.model, m.api_style) for m in presets[0].model_options],
            [
                ("gpt-5.6-terra", "responses"),
                ("claude-sonnet-4", "messages"),
                ("gemini-2.5-pro", "chat"),
            ],
        )
        self.assertIn(("o4-mini", "responses"), [(m.model, m.api_style) for m in presets[1].model_options])

    def test_dict_api_presets_unified_config(self):
        cfg = Settings(
            _env_file=None,
            api_presets={
                "https://relay.example.com/v1": {
                    "purchase_url": "https://buy.example.com",
                    "models": {
                        "gpt-5.6-terra": "responses",
                        "claude-sonnet-4": "messages",
                        "gemini-2.5-pro": "chat",
                    },
                },
                "https://api.openai.com/v1": "https://platform.openai.com/api-keys",
                "https://user:pass@bad.example.com/v1": "https://evil.example.com",
            },
        )
        presets = cfg.get_api_presets()
        self.assertEqual(
            [(p.api_base, p.purchase_url) for p in presets],
            [
                ("https://relay.example.com/v1", "https://buy.example.com"),
                ("https://api.openai.com/v1", "https://platform.openai.com/api-keys"),
            ],
        )
        self.assertEqual(
            [(m.model, m.api_style) for m in presets[0].model_options],
            [
                ("gpt-5.6-terra", "responses"),
                ("claude-sonnet-4", "messages"),
                ("gemini-2.5-pro", "chat"),
            ],
        )
        self.assertIn(("o4-mini", "responses"), [(m.model, m.api_style) for m in presets[1].model_options])

    def test_dict_api_presets_comma_models_and_colon_tags(self):
        cfg = Settings(
            _env_file=None,
            api_presets=json.dumps(
                {
                    "https://relay.example.com/v1": {
                        "purchase_url": "https://buy.example.com",
                        "models": "gpt-5.6-terra:responses, claude-sonnet-4, ollama/llama3:8b",
                    }
                }
            ),
        )
        presets = cfg.get_api_presets()
        self.assertEqual(
            [(m.model, m.api_style) for m in presets[0].model_options],
            [
                ("gpt-5.6-terra", "responses"),
                ("claude-sonnet-4", "messages"),
                ("ollama/llama3:8b", "chat"),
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

    def test_invalid_default_api_base_is_skipped_not_substituted(self):
        cfg = Settings(
            _env_file=None,
            default_api_base="https://user:secret@relay.example.com/v1",
        )
        presets = cfg.get_api_presets()
        self.assertEqual([p.id for p in presets], ["openai"])
        self.assertEqual(presets[0].api_base, "https://api.openai.com/v1")

    def test_non_string_and_malformed_env_values_fall_back_safely_and_exclude_logs(self):
        cfg = Settings(
            _env_file=None,
            model_list={"gpt-5": None},
            api_presets=123,
        )
        presets = cfg.get_api_presets()
        self.assertEqual(len(presets), 1)
        self.assertEqual(presets[0].api_base, "https://api.openai.com/v1")

        cfg_bool = Settings(_env_file=None, api_presets=True)
        self.assertEqual(len(cfg_bool.get_api_presets()), 1)

        cfg_secret = Settings(
            _env_file=None,
            api_presets=[{"api_base": "https://user:topsecret@relay.example.com/v1"}],
        )
        dumped = cfg_secret.model_dump_json()
        self.assertNotIn("topsecret", dumped)
        self.assertNotIn("api_presets", dumped)

    def test_invalid_api_presets_json_falls_back(self):
        cfg = Settings(_env_file=None, api_presets="{not-json")
        presets = cfg.get_api_presets()
        self.assertEqual(len(presets), 1)
        self.assertEqual(presets[0].api_base, "https://api.openai.com/v1")


if __name__ == "__main__":
    unittest.main()
