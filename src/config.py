import json
import logging
from typing import Tuple
from urllib.parse import urlparse

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

from src.models import ApiPreset, PurchaseLink

_logger = logging.getLogger(__name__)
_VALID_API_STYLES = ("chat", "responses", "messages")


def _is_safe_http_url(url: str) -> bool:
    try:
        parsed = urlparse(url.strip())
        parsed.port
    except ValueError:
        return False
    return parsed.scheme in ("http", "https") and bool(parsed.hostname)


def _dedupe_strings(items: list[str]) -> list[str]:
    result: list[str] = []
    seen: set[str] = set()
    for raw in items:
        val = str(raw).strip()
        if val and val not in seen:
            seen.add(val)
            result.append(val)
    return result


def _parse_str_list(raw: str) -> list[str]:
    text = (raw or "").strip()
    if not text:
        return []
    if text.startswith("["):
        try:
            parsed = json.loads(text)
            if isinstance(parsed, list):
                return _dedupe_strings([str(x) for x in parsed if isinstance(x, (str, int, float))])
        except (ValueError, TypeError):
            _logger.warning("Failed to parse JSON string list from config, falling back to comma split")
    return _dedupe_strings(text.split(","))


def _dedupe_purchase_links(links: list[PurchaseLink]) -> list[PurchaseLink]:
    result: list[PurchaseLink] = []
    seen: set[str] = set()
    for link in links:
        url = link.url.strip()
        if not _is_safe_http_url(url) or url in seen:
            continue
        seen.add(url)
        label = link.label.strip() or "获取 API KEY"
        result.append(PurchaseLink(label=label, url=url))
    return result


def _parse_purchase_links(raw: str, default_label: str = "获取 API KEY") -> list[PurchaseLink]:
    text = (raw or "").strip()
    if not text:
        return []
    links: list[PurchaseLink] = []
    if text.startswith("["):
        try:
            parsed = json.loads(text)
            if isinstance(parsed, list):
                for idx, item in enumerate(parsed, start=1):
                    if isinstance(item, dict):
                        url = str(item.get("url", "")).strip()
                        label = str(item.get("label") or item.get("name") or f"{default_label} {idx}").strip()
                        if url:
                            links.append(PurchaseLink(label=label, url=url))
                    elif isinstance(item, str) and item.strip():
                        label = default_label if len(parsed) == 1 else f"{default_label} {idx}"
                        links.append(PurchaseLink(label=label, url=item.strip()))
                return _dedupe_purchase_links(links)
        except (ValueError, TypeError):
            _logger.warning("Failed to parse purchase_url_list JSON, falling back to comma split")

    parts = [p.strip() for p in text.split(",") if p.strip()]
    for idx, part in enumerate(parts, start=1):
        if "|" in part:
            label, url = part.split("|", 1)
            links.append(PurchaseLink(label=label.strip() or default_label, url=url.strip()))
        else:
            label = default_label if len(parts) == 1 else f"{default_label} {idx}"
            links.append(PurchaseLink(label=label, url=part))
    return _dedupe_purchase_links(links)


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

    # openai settings defaults & preset lists
    default_provider_name: str = "默认服务"
    default_api_base: str = "https://api.openai.com/v1"
    default_model: str = "gpt-5.6-terra"
    model_list: str = ""
    purchase_url: str = ""
    purchase_url_list: str = ""

    # secondary OpenAI preset (configurable via env)
    openai_provider_name: str = "OpenAI"
    openai_api_base: str = "https://api.openai.com/v1"
    openai_default_model: str = "gpt-4o-mini"
    openai_model_list: str = "gpt-4o-mini,gpt-4o,gpt-4.1,gpt-4.1-mini,o4-mini"
    openai_purchase_url: str = "https://platform.openai.com/api-keys"
    openai_api_style: str = "chat"

    # optional JSON array override for complete API presets list
    api_presets: str = ""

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
        default_models = _dedupe_strings(
            ([self.default_model] if self.default_model.strip() else [])
            + _parse_str_list(self.model_list)
        )
        default_purchase_links: list[PurchaseLink] = []
        if self.purchase_url.strip():
            default_purchase_links.append(
                PurchaseLink(label="获取 API KEY", url=self.purchase_url.strip())
            )
        default_purchase_links.extend(_parse_purchase_links(self.purchase_url_list))
        default_purchase_links = _dedupe_purchase_links(default_purchase_links)

        default_style = self.api_style if self.api_style in _VALID_API_STYLES else "chat"
        default_preset = ApiPreset(
            id="default",
            name=self.default_provider_name.strip() or "默认服务",
            api_base=self.default_api_base.strip() or "https://api.openai.com/v1",
            default_model=default_models[0] if default_models else self.default_model.strip(),
            models=default_models,
            purchase_url=default_purchase_links[0].url if default_purchase_links else "",
            purchase_urls=default_purchase_links,
            api_style=default_style,
        )

        openai_models = _dedupe_strings(
            ([self.openai_default_model] if self.openai_default_model.strip() else [])
            + _parse_str_list(self.openai_model_list)
        )
        openai_purchase_links = _dedupe_purchase_links(
            [PurchaseLink(label="OpenAI API Keys", url=self.openai_purchase_url.strip())]
            if self.openai_purchase_url.strip()
            else []
        )
        openai_style = (
            self.openai_api_style if self.openai_api_style in _VALID_API_STYLES else "chat"
        )
        openai_preset = ApiPreset(
            id="openai",
            name=self.openai_provider_name.strip() or "OpenAI",
            api_base=self.openai_api_base.strip() or "https://api.openai.com/v1",
            default_model=openai_models[0] if openai_models else self.openai_default_model.strip(),
            models=openai_models,
            purchase_url=openai_purchase_links[0].url if openai_purchase_links else "",
            purchase_urls=openai_purchase_links,
            api_style=openai_style,
        )
        return [default_preset, openai_preset]

    def get_api_presets(self) -> list[ApiPreset]:
        raw = (self.api_presets or "").strip()
        if not raw:
            return self._build_default_presets()

        try:
            parsed = json.loads(raw)
        except (ValueError, TypeError):
            _logger.warning("Failed to parse api_presets JSON, falling back to default presets")
            return self._build_default_presets()

        if not isinstance(parsed, list):
            _logger.warning("api_presets must be a JSON array, falling back to default presets")
            return self._build_default_presets()

        presets: list[ApiPreset] = []
        seen_ids: set[str] = set()
        for idx, item in enumerate(parsed):
            if not isinstance(item, dict):
                continue
            api_base = str(item.get("api_base", "")).strip()
            if not _is_safe_http_url(api_base):
                continue
            preset_id = str(item.get("id") or f"preset_{idx + 1}").strip()
            if not preset_id or preset_id in seen_ids:
                continue
            seen_ids.add(preset_id)

            name = str(item.get("name") or preset_id).strip()
            default_model = str(item.get("default_model") or "").strip()
            raw_models = item.get("models")
            models_list: list[str] = []
            if isinstance(raw_models, list):
                models_list = [str(m) for m in raw_models if isinstance(m, (str, int, float))]
            elif isinstance(raw_models, str):
                models_list = _parse_str_list(raw_models)
            models = _dedupe_strings(([default_model] if default_model else []) + models_list)
            resolved_default_model = default_model or (models[0] if models else "")

            links: list[PurchaseLink] = []
            single_purchase_url = str(item.get("purchase_url") or "").strip()
            if single_purchase_url:
                links.append(PurchaseLink(label=f"获取 {name} API KEY", url=single_purchase_url))
            raw_purchase_urls = item.get("purchase_urls")
            if isinstance(raw_purchase_urls, list):
                for l_idx, link_item in enumerate(raw_purchase_urls, start=1):
                    if isinstance(link_item, dict):
                        url = str(link_item.get("url", "")).strip()
                        label = str(link_item.get("label") or link_item.get("name") or f"获取 API KEY {l_idx}").strip()
                        if url:
                            links.append(PurchaseLink(label=label, url=url))
                    elif isinstance(link_item, str) and link_item.strip():
                        links.append(PurchaseLink(label=f"获取 API KEY {l_idx}", url=link_item.strip()))
            elif isinstance(raw_purchase_urls, str):
                links.extend(_parse_purchase_links(raw_purchase_urls))
            links = _dedupe_purchase_links(links)

            raw_style = str(item.get("api_style") or "chat").strip()
            api_style = raw_style if raw_style in _VALID_API_STYLES else "chat"

            presets.append(
                ApiPreset(
                    id=preset_id,
                    name=name,
                    api_base=api_base,
                    default_model=resolved_default_model,
                    models=models,
                    purchase_url=links[0].url if links else "",
                    purchase_urls=links,
                    api_style=api_style,
                )
            )

        return presets or self._build_default_presets()

    def get_model_list(self, presets: list[ApiPreset] | None = None) -> list[str]:
        active_presets = presets if presets is not None else self.get_api_presets()
        combined: list[str] = []
        for preset in active_presets:
            if preset.default_model:
                combined.append(preset.default_model)
            combined.extend(preset.models)
        combined.extend(_parse_str_list(self.model_list))
        return _dedupe_strings(combined)

    def get_purchase_urls(self, presets: list[ApiPreset] | None = None) -> list[PurchaseLink]:
        active_presets = presets if presets is not None else self.get_api_presets()
        combined: list[PurchaseLink] = []
        for preset in active_presets:
            combined.extend(preset.purchase_urls)
        if self.purchase_url.strip():
            combined.append(PurchaseLink(label="获取 API KEY", url=self.purchase_url.strip()))
        combined.extend(_parse_purchase_links(self.purchase_url_list))
        return _dedupe_purchase_links(combined)


settings = Settings()
