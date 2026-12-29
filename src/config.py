import json
import logging
from typing import Any, Tuple
from urllib.parse import urlparse

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

from src.models import ApiPreset, ModelOption

_logger = logging.getLogger(__name__)
_VALID_API_STYLES = ("chat", "responses", "messages")
_BUILTIN_OPENAI_API_BASE = "https://api.openai.com/v1"
_BUILTIN_OPENAI_MODELS = [
    ModelOption(model="gpt-4o-mini", api_style="chat"),
    ModelOption(model="gpt-4o", api_style="chat"),
    ModelOption(model="gpt-4.1", api_style="chat"),
    ModelOption(model="gpt-4.1-mini", api_style="chat"),
    ModelOption(model="o4-mini", api_style="responses"),
]
_BUILTIN_OPENAI_PURCHASE_URL = "https://platform.openai.com/api-keys"


def _is_safe_http_url(url: str) -> bool:
    try:
        parsed = urlparse(url.strip())
        parsed.port
    except ValueError:
        return False
    return (
        parsed.scheme in ("http", "https")
        and bool(parsed.hostname)
        and parsed.username is None
        and parsed.password is None
    )


def _sanitize_http_url(url: str) -> str:
    cleaned = (url or "").strip()
    return cleaned if _is_safe_http_url(cleaned) else ""


def infer_api_style_for_model(model: str, fallback: str = "chat") -> str:
    lower = model.strip().lower()
    base = lower.rsplit("/", 1)[-1]
    if base.startswith("claude") or "claude-" in lower:
        return "messages"
    if (
        base.startswith(("o1", "o3", "o4"))
        or "codex" in base
    ):
        return "responses"
    return fallback if fallback in _VALID_API_STYLES else "chat"


def _parse_single_model_token(token: str, fallback_style: str = "chat") -> ModelOption | None:
    text = token.strip()
    if not text:
        return None
    if ":" in text:
        maybe_model, maybe_style = text.rsplit(":", 1)
        style_lower = maybe_style.strip().lower()
        if maybe_model.strip() and style_lower in _VALID_API_STYLES:
            return ModelOption(model=maybe_model.strip(), api_style=style_lower)
    return ModelOption(
        model=text,
        api_style=infer_api_style_for_model(text, fallback=fallback_style),
    )


def _dedupe_model_options(options: list[ModelOption]) -> list[ModelOption]:
    result: list[ModelOption] = []
    seen: set[str] = set()
    for opt in options:
        name = opt.model.strip()
        if not name or name in seen:
            continue
        seen.add(name)
        style = opt.api_style if opt.api_style in _VALID_API_STYLES else "chat"
        result.append(ModelOption(model=name, api_style=style))
    return result


def _parse_model_options(raw: Any, fallback_style: str = "chat") -> list[ModelOption]:
    if raw is None:
        return []

    parsed: Any = raw
    if isinstance(raw, str):
        text = raw.strip()
        if not text:
            return []
        if text.startswith("{") or text.startswith("["):
            try:
                loaded = json.loads(text)
                if isinstance(loaded, (dict, list)):
                    parsed = loaded
            except (ValueError, TypeError):
                _logger.warning("Failed to parse model_list JSON, falling back to comma split")
        if parsed is raw:
            parsed = text.split(",")

    options: list[ModelOption] = []
    if isinstance(parsed, dict):
        for raw_model, raw_style in parsed.items():
            model_name = str(raw_model).strip()
            if not model_name:
                continue
            style_str = str(raw_style or "").strip().lower()
            style = (
                style_str
                if style_str in _VALID_API_STYLES
                else infer_api_style_for_model(model_name, fallback=fallback_style)
            )
            options.append(ModelOption(model=model_name, api_style=style))
        return _dedupe_model_options(options)

    if not isinstance(parsed, list):
        return []

    for item in parsed:
        if isinstance(item, ModelOption):
            options.append(item)
        elif isinstance(item, dict):
            model_name = str(item.get("model") or item.get("id") or item.get("name") or "").strip()
            if not model_name:
                continue
            raw_style = str(item.get("api_style") or item.get("protocol") or "").strip().lower()
            style = (
                raw_style
                if raw_style in _VALID_API_STYLES
                else infer_api_style_for_model(model_name, fallback=fallback_style)
            )
            options.append(ModelOption(model=model_name, api_style=style))
        elif isinstance(item, (str, int, float)):
            opt = _parse_single_model_token(str(item), fallback_style=fallback_style)
            if opt is not None:
                options.append(opt)

    return _dedupe_model_options(options)


class Settings(BaseSettings):

    model_config = SettingsConfigDict(env_file=".env")

    # project settings
    project_name: str = "ai-divination"

    # OpenAI API settings
    api_key: str = Field(default="", exclude=True)
    api_base: str = "https://api.openai.com/v1"
    model: str = "gpt-5.6-terra"
    # upstream api style: chat | responses | messages
    api_style: str = "chat"
    # temperature used by the chat api, ignored by the responses api
    api_temperature: float = 0.9
    # reasoning effort for responses api and supported chat reasoning models (gpt-5*/o1*/o3*/o4*), empty means provider default
    api_reasoning_effort: str = ""
    # output token budget for responses/chat/messages api (reasoning tokens are billed against it too)
    api_max_output_tokens: int = 16384

    # github oauth login settings
    github_client_id: str = ""
    github_client_secret: str = Field(default="", exclude=True)
    jwt_secret: str = Field(default="secret", exclude=True)

    # google ads settings
    ad_client: str = ""
    ad_slot: str = ""

    # API settings dropdown defaults (existing fields kept for backward compatibility)
    default_api_base: str = "https://api.openai.com/v1"
    default_model: str = "gpt-5.6-terra"
    purchase_url: str = ""
    # model -> protocol dict {"model": "chat|responses|messages"}, JSON array, or comma-separated string
    model_list: dict[str, str] | list[Any] | str = ""
    # api_base -> purchase_url dict {"https://...": "https://..."} (or object value / JSON array)
    api_presets: dict[str, Any] | list[Any] | str = ""

    # cache settings
    cache_client_type: str = "memory"
    redis_url: str = Field(default="", exclude=True, alias="KV_URL")
    upstash_api_url: str = Field(default="", alias="KV_REST_API_URL")
    upstash_api_token: str = Field(default="", exclude=True, alias="KV_REST_API_TOKEN")

    # rate limit settings
    enable_rate_limit: bool = True
    # rate limit xxx request per xx seconds
    rate_limit: Tuple[int, int] = (60, 60 * 60)
    user_rate_limit: Tuple[int, int] = (600, 60 * 60)

    def get_human_rate_limit(self) -> str:
        max_reqs, time_window_seconds = self.rate_limit
        # convert to human readable format
        return f"{max_reqs}req/{time_window_seconds}seconds"

    def get_human_user_rate_limit(self) -> str:
        max_reqs, time_window_seconds = self.user_rate_limit
        # convert to human readable format
        return f"{max_reqs}req/{time_window_seconds}seconds"

    def _build_default_presets(self) -> list[ApiPreset]:
        raw_default_base = (self.default_api_base or "").strip()
        default_base = _sanitize_http_url(raw_default_base)
        if raw_default_base and not default_base:
            _logger.warning("Ignoring invalid or credential-bearing default_api_base")

        server_style = self.api_style if self.api_style in _VALID_API_STYLES else "chat"
        parsed_model_list = _parse_model_options(self.model_list, fallback_style="chat")
        default_model_clean = self.default_model.strip()
        explicit_default = next(
            (opt for opt in parsed_model_list if opt.model == default_model_clean),
            None,
        )
        default_model_options = _dedupe_model_options(
            (
                [explicit_default or ModelOption(model=default_model_clean, api_style=server_style)]
                if default_model_clean
                else []
            )
            + parsed_model_list
        )
        default_purchase_url = _sanitize_http_url(self.purchase_url)

        openai_base = _BUILTIN_OPENAI_API_BASE
        openai_model_options = list(_BUILTIN_OPENAI_MODELS)
        openai_purchase_url = _BUILTIN_OPENAI_PURCHASE_URL

        if default_base and default_base.rstrip("/") == openai_base.rstrip("/"):
            merged_options = _dedupe_model_options(default_model_options + openai_model_options)
            return [
                ApiPreset(
                    id="default",
                    api_base=default_base,
                    default_model=merged_options[0].model if merged_options else default_model_clean,
                    models=[opt.model for opt in merged_options],
                    model_options=merged_options,
                    purchase_url=default_purchase_url or openai_purchase_url,
                )
            ]

        presets: list[ApiPreset] = []
        if default_base:
            presets.append(
                ApiPreset(
                    id="default",
                    api_base=default_base,
                    default_model=(
                        default_model_options[0].model if default_model_options else default_model_clean
                    ),
                    models=[opt.model for opt in default_model_options],
                    model_options=default_model_options,
                    purchase_url=default_purchase_url,
                )
            )
        presets.append(
            ApiPreset(
                id="openai",
                api_base=openai_base,
                default_model=openai_model_options[0].model,
                models=[opt.model for opt in openai_model_options],
                model_options=openai_model_options,
                purchase_url=openai_purchase_url,
            )
        )
        return presets

    def get_api_presets(self) -> list[ApiPreset]:
        raw = self.api_presets
        if not raw:
            return self._build_default_presets()

        parsed: Any = raw
        if isinstance(raw, str):
            text = raw.strip()
            if not text:
                return self._build_default_presets()
            try:
                parsed = json.loads(text)
            except (ValueError, TypeError):
                _logger.warning("Failed to parse api_presets JSON, falling back to default presets")
                return self._build_default_presets()

        if isinstance(parsed, dict):
            server_style = self.api_style if self.api_style in _VALID_API_STYLES else "chat"
            shared_models = _parse_model_options(self.model_list, fallback_style="chat")
            default_model_clean = self.default_model.strip()
            explicit_default = next(
                (opt for opt in shared_models if opt.model == default_model_clean),
                None,
            )
            fallback_default_options = _dedupe_model_options(
                (
                    [explicit_default or ModelOption(model=default_model_clean, api_style=server_style)]
                    if default_model_clean
                    else []
                )
                + shared_models
            )

            presets: list[ApiPreset] = []
            seen_urls: set[str] = set()
            for idx, (raw_url, raw_val) in enumerate(parsed.items(), start=1):
                api_base = _sanitize_http_url(str(raw_url))
                if not api_base:
                    continue
                norm_url = api_base.rstrip("/")
                if norm_url in seen_urls:
                    continue
                seen_urls.add(norm_url)

                if isinstance(raw_val, dict):
                    purchase_url = _sanitize_http_url(str(raw_val.get("purchase_url") or ""))
                    default_model = str(raw_val.get("default_model") or "").strip()
                    raw_models = raw_val.get("models")
                    parsed_models = (
                        _parse_model_options(raw_models)
                        if raw_models is not None
                        else (
                            list(_BUILTIN_OPENAI_MODELS)
                            if norm_url == _BUILTIN_OPENAI_API_BASE.rstrip("/")
                            else list(fallback_default_options)
                        )
                    )
                else:
                    purchase_url = _sanitize_http_url(str(raw_val or ""))
                    default_model = ""
                    parsed_models = (
                        list(_BUILTIN_OPENAI_MODELS)
                        if norm_url == _BUILTIN_OPENAI_API_BASE.rstrip("/")
                        else list(fallback_default_options)
                    )

                seed: list[ModelOption] = []
                if default_model:
                    existing = next((opt for opt in parsed_models if opt.model == default_model), None)
                    seed.append(
                        existing
                        or ModelOption(
                            model=default_model,
                            api_style=infer_api_style_for_model(default_model),
                        )
                    )
                model_options = _dedupe_model_options(seed + parsed_models)
                resolved_default_model = default_model or (
                    model_options[0].model if model_options else ""
                )

                presets.append(
                    ApiPreset(
                        id=f"preset_{idx}",
                        api_base=api_base,
                        default_model=resolved_default_model,
                        models=[opt.model for opt in model_options],
                        model_options=model_options,
                        purchase_url=purchase_url,
                    )
                )
            return presets or self._build_default_presets()

        if not isinstance(parsed, list):
            _logger.warning("api_presets must be a JSON object or array, falling back to default presets")
            return self._build_default_presets()

        presets = []
        seen_ids: set[str] = set()
        server_style = self.api_style if self.api_style in _VALID_API_STYLES else "chat"
        shared_models = _parse_model_options(self.model_list, fallback_style="chat")
        default_model_clean = self.default_model.strip()
        explicit_default = next(
            (opt for opt in shared_models if opt.model == default_model_clean),
            None,
        )
        fallback_default_options = _dedupe_model_options(
            (
                [explicit_default or ModelOption(model=default_model_clean, api_style=server_style)]
                if default_model_clean
                else []
            )
            + shared_models
        )

        for idx, item in enumerate(parsed):
            if not isinstance(item, dict):
                continue
            api_base = _sanitize_http_url(str(item.get("api_base") or item.get("url") or ""))
            if not api_base:
                continue
            preset_id = str(item.get("id") or f"preset_{idx + 1}").strip()
            if not preset_id or preset_id in seen_ids:
                continue
            seen_ids.add(preset_id)

            default_model = str(item.get("default_model") or "").strip()
            raw_models = item.get("models")
            if raw_models is not None:
                parsed_models = _parse_model_options(raw_models)
            elif api_base.rstrip("/") == _BUILTIN_OPENAI_API_BASE.rstrip("/"):
                parsed_models = list(_BUILTIN_OPENAI_MODELS)
            else:
                parsed_models = list(fallback_default_options)

            seed = []
            if default_model:
                existing = next((opt for opt in parsed_models if opt.model == default_model), None)
                seed.append(
                    existing
                    or ModelOption(
                        model=default_model,
                        api_style=infer_api_style_for_model(default_model),
                    )
                )
            model_options = _dedupe_model_options(seed + parsed_models)
            resolved_default_model = default_model or (model_options[0].model if model_options else "")
            purchase_url = _sanitize_http_url(str(item.get("purchase_url") or ""))

            presets.append(
                ApiPreset(
                    id=preset_id,
                    api_base=api_base,
                    default_model=resolved_default_model,
                    models=[opt.model for opt in model_options],
                    model_options=model_options,
                    purchase_url=purchase_url,
                )
            )

        return presets or self._build_default_presets()

    def get_model_options(self, presets: list[ApiPreset] | None = None) -> list[ModelOption]:
        active_presets = presets if presets is not None else self.get_api_presets()
        combined: list[ModelOption] = []
        for preset in active_presets:
            if preset.model_options:
                combined.extend(preset.model_options)
            else:
                if preset.default_model:
                    combined.append(
                        ModelOption(
                            model=preset.default_model,
                            api_style=infer_api_style_for_model(preset.default_model),
                        )
                    )
                combined.extend(_parse_model_options(preset.models))
        combined.extend(_parse_model_options(self.model_list))
        return _dedupe_model_options(combined)

    def get_model_list(self, presets: list[ApiPreset] | None = None) -> list[str]:
        return [opt.model for opt in self.get_model_options(presets)]


settings = Settings()
