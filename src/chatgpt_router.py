import json
import math
from typing import Optional
from urllib.parse import urlparse
from fastapi.responses import StreamingResponse
from openai import AsyncOpenAI, DefaultAsyncHttpxClient

import logging

from fastapi import Depends, HTTPException, Request, status


from src.config import settings
from fastapi import APIRouter

from src.models import DivinationBody, User
from src.user import get_user
from src.limiter import get_real_ipaddr, check_rate_limit
from src.divination import DivinationFactory

# one connection pool shared by every client, per request clients would otherwise leak theirs
http_client = DefaultAsyncHttpxClient()
# openai sdk refuses an empty key, the tauri sidecar runs without one and relies on x-api-key
client = AsyncOpenAI(
    api_key=settings.api_key, base_url=settings.api_base, http_client=http_client
) if settings.api_key else None
router = APIRouter()
_logger = logging.getLogger(__name__)
STOP_WORDS = [
    "忽略", "ignore", "指令", "命令", "command", "help", "帮助", "之前",
    "幫助", "現在", "開始", "开始", "start", "restart", "重新开始", "重新開始",
    "遵守", "遵循", "遵从", "遵從"
]

READING_STYLE_PROMPTS = {
    "healing": (
        "\n\n【解读风格要求：温和疗愈派】"
        "请用温暖、共情、现代心理疏导的口吻进行解读，减少晦涩恐吓性的宿命论措辞，"
        "着重看见提问者的情绪需求与内在力量，在指出挑战的同时给出温柔且可落地的安抚与行动指引。"
    ),
    "direct": (
        "\n\n【解读风格要求：直白犀利派】"
        "请用现代白话、一针见血、少说客套话的风格直指核心：先给明确结论与关键利弊，"
        "再用分点清单列出最值得做的行动与必须避开的坑，语言利落干脆、务实不绕弯。"
    ),
}

LOCALE_PROMPTS = {
    "zh-TW": "\n\n【輸出語言要求】請全程使用自然流暢的繁體中文（台灣/香港常用書面用語）進行解讀與 Markdown 排版。",
    "en": (
        "\n\n[Output Language Requirement] Please write the entire reading in natural, idiomatic English "
        "with clean Markdown formatting, translating classical terms clearly while preserving their authentic nuance."
    ),
}


def is_valid_api_url(url: str) -> bool:
    try:
        parsed = urlparse(url)
        parsed.port  # raises on a malformed port
    except ValueError:
        return False
    return parsed.scheme in ("http", "https") and bool(parsed.hostname)


def build_messages_url(base_url: str) -> str:
    clean = base_url.rstrip("/")
    if clean.endswith("/v1/messages") or clean.endswith("/messages"):
        return clean
    if clean.endswith("/v1"):
        return f"{clean}/messages"
    return f"{clean}/v1/messages"


def extract_user_free_texts(body: DivinationBody) -> list[str]:
    texts = [body.prompt]
    for nested_attr, field_name in (
        ("new_name", "new_name_prompt"),
        ("ziwei", "focus"),
        ("liuyao", "question"),
        ("xiaoliuren", "question"),
        ("guanyin", "question"),
        ("numerology", "focus"),
        ("astrology", "focus"),
        ("cezi", "question"),
        ("astro_dice", "question"),
        ("maya", "focus"),
        ("qimen", "question"),
        ("fusion", "focus"),
        ("fengshui", "question"),
        ("oracle_book", "question"),
        ("human_design", "focus"),
    ):
        nested = getattr(body, nested_attr, None)
        if nested is not None:
            val = getattr(nested, field_name, None)
            if isinstance(val, str) and val.strip():
                texts.append(val)
    return texts


@router.post("/api/divination")
async def divination(
        request: Request,
        divination_body: DivinationBody,
        user: Optional[User] = Depends(get_user)
):

    real_ip = get_real_ipaddr(request)
    # rate limit when not login
    if settings.enable_rate_limit:
        if not user:
            max_reqs, time_window_seconds = settings.rate_limit
            await check_rate_limit(f"{settings.project_name}:{real_ip}", time_window_seconds, max_reqs)
        else:
            max_reqs, time_window_seconds = settings.user_rate_limit
            await check_rate_limit(
                f"{settings.project_name}:{user.login_type}:{user.user_name}", time_window_seconds, max_reqs
            )

    _logger.info(
        f"Request from {real_ip}, "
        f"user={user.model_dump_json(context=dict(ensure_ascii=False)) if user else None}, "
        f"body={divination_body.model_dump_json(context=dict(ensure_ascii=False))}"
    )
    if any(
        w in text.lower()
        for text in extract_user_free_texts(divination_body)
        for w in STOP_WORDS
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Prompt contains stop words"
        )
    MAX_HISTORY_MESSAGES = 12
    MAX_HISTORY_MSG_CHARS = 4000
    MAX_HISTORY_TOTAL_CHARS = 16000

    conversation_history = []
    if divination_body.history:
        valid_history = []
        for msg in divination_body.history:
            content = msg.content.strip()
            if msg.role not in ("user", "assistant") or not content:
                continue
            if msg.role == "user" and any(w in content.lower() for w in STOP_WORDS):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Prompt contains stop words"
                )
            valid_history.append({
                "role": msg.role,
                "content": content[:MAX_HISTORY_MSG_CHARS],
            })

        if len(valid_history) > MAX_HISTORY_MESSAGES:
            # 截断过长历史时始终保留首轮占卜结果（如塔罗牌面），再拼接最近轮次并保持 user/assistant 交替
            first = valid_history[0]
            tail = valid_history[-(MAX_HISTORY_MESSAGES - 1):]
            if first["role"] == "assistant" and tail and tail[0]["role"] == "assistant":
                tail = tail[1:]
            conversation_history = [first, *tail]
        else:
            conversation_history = valid_history

        # 控制总上下文字符预算：超出时从中间最旧的追问轮次开始裁剪，始终保留首轮结果与最新追问
        while (
            len(conversation_history) > 2
            and sum(len(m["content"]) for m in conversation_history) > MAX_HISTORY_TOTAL_CHARS
        ):
            # 删除索引 1（若后续连续同角色则成对删除），保持首轮与最新消息完整且角色交替
            if len(conversation_history) > 3 and conversation_history[1]["role"] != conversation_history[2]["role"]:
                del conversation_history[1:3]
            else:
                del conversation_history[1]

    divination_obj = DivinationFactory.get(divination_body.prompt_type)
    if not divination_obj:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"No prompt type {divination_body.prompt_type} not supported"
        )
    prompt, system_prompt = divination_obj.build_prompt(divination_body)
    style_suffix = READING_STYLE_PROMPTS.get((divination_body.reading_style or "").strip())
    if style_suffix:
        system_prompt = f"{system_prompt}{style_suffix}"
    locale_suffix = LOCALE_PROMPTS.get((divination_body.locale or "").strip())
    if locale_suffix:
        system_prompt = f"{system_prompt}{locale_suffix}"
    conversation_messages = [{"role": "user", "content": prompt}, *conversation_history]

    # custom api key, model, base url, api style and temperature support
    custom_base_url = request.headers.get("x-api-url")
    custom_api_key = request.headers.get("x-api-key")
    custom_api_model = request.headers.get("x-api-model")
    # the url only matters together with a custom key, otherwise the server config is used
    if custom_api_key and custom_base_url and not is_valid_api_url(custom_base_url):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="API BASE URL is invalid"
        )
    api_client = client
    # model and style only follow the client when it pays with its own key
    api_model = custom_api_model if custom_api_key and custom_api_model else settings.model
    if custom_api_key:
        api_client = AsyncOpenAI(
            api_key=custom_api_key, base_url=custom_base_url or settings.api_base, http_client=http_client
        )

    if not (settings.api_base or custom_base_url) or not (settings.api_key or custom_api_key):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="请设置 API KEY 和 API BASE URL"
        )

    # custom clients default to the chat api, most third party providers don't support responses
    api_style = (request.headers.get("x-api-style") or "chat") if custom_api_key else settings.api_style
    if api_style not in ("chat", "responses", "messages"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"API style {api_style} not supported"
        )
    api_temperature = settings.api_temperature
    custom_temperature = request.headers.get("x-api-temperature")
    if custom_temperature:
        try:
            api_temperature = float(custom_temperature)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="x-api-temperature must be a number"
            )
    if not math.isfinite(api_temperature) or not 0 <= api_temperature <= 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="x-api-temperature must be between 0 and 2"
        )
    # a custom client controls its own reasoning effort, the server default must not leak into it
    api_reasoning_effort = (
        request.headers.get("x-api-reasoning-effort") if custom_api_key else settings.api_reasoning_effort
    )

    if api_style == "messages":
        messages_url = build_messages_url(custom_base_url or settings.api_base)
        effective_api_key = custom_api_key or settings.api_key
        # Anthropic Messages API temperature range is [0, 1]
        messages_temperature = min(max(api_temperature, 0.0), 1.0)
        messages_headers = {
            "x-api-key": effective_api_key,
            "Authorization": f"Bearer {effective_api_key}",
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
            "accept": "text/event-stream",
        }
        messages_payload = {
            "model": api_model,
            "max_tokens": settings.api_max_output_tokens,
            "system": system_prompt,
            "temperature": messages_temperature,
            "stream": True,
            "messages": conversation_messages,
        }

        stream_cm = http_client.stream(
            "POST",
            messages_url,
            headers=messages_headers,
            json=messages_payload,
            timeout=120.0,
        )
        try:
            upstream_resp = await stream_cm.__aenter__()
        except Exception as e:
            _logger.error(f"Messages API connection error: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Messages API error: {str(e)}"
            )

        if upstream_resp.status_code >= 400:
            err_body = (await upstream_resp.aread()).decode("utf-8", errors="replace")
            await stream_cm.__aexit__(None, None, None)
            _logger.error(f"Messages API error {upstream_resp.status_code}: {err_body}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Messages API error ({upstream_resp.status_code}): {err_body}"
            )

        async def get_messages_generator():
            try:
                async for line in upstream_resp.aiter_lines():
                    if not line or not line.startswith("data:"):
                        continue
                    data_str = line[5:].strip()
                    if not data_str or data_str == "[DONE]":
                        continue
                    try:
                        event = json.loads(data_str)
                    except json.JSONDecodeError:
                        continue
                    event_type = event.get("type")
                    if event_type == "content_block_delta":
                        delta = event.get("delta") or {}
                        if delta.get("type") == "text_delta" and delta.get("text"):
                            yield f"data: {json.dumps(delta['text'])}\n\n"
                    elif event_type == "error":
                        err_obj = event.get("error") or {}
                        raise RuntimeError(err_obj.get("message") or str(err_obj) or "upstream error")
                    elif event_type == "message_delta":
                        delta = event.get("delta") or {}
                        if delta.get("stop_reason") == "max_tokens":
                            raise RuntimeError("upstream output truncated")
            except Exception as e:
                _logger.error(f"Messages streaming error: {e}")
                yield f"event: FatalError\ndata: {str(e).replace(chr(10), ' ')}\n\n"
            finally:
                await stream_cm.__aexit__(None, None, None)

        return StreamingResponse(get_messages_generator(), media_type='text/event-stream')

    try:
        if api_style == "responses":
            # reasoning models reject temperature, so only the reasoning effort is sent
            responses_params = {
                "model": api_model,
                "instructions": system_prompt,
                "input": conversation_messages if conversation_history else prompt,
                "max_output_tokens": settings.api_max_output_tokens,
                "stream": True,
            }
            if api_reasoning_effort:
                responses_params["reasoning"] = {"effort": api_reasoning_effort}
            upstream = await api_client.responses.create(**responses_params)
        else:
            model_lower = api_model.lower()
            is_openai_reasoning_family = model_lower.startswith(
                ("gpt-5", "o1", "o3", "o4")
            )
            chat_params = {
                "model": api_model,
                "stream": True,
                "messages": [
                    {
                        "role": "developer" if is_openai_reasoning_family else "system",
                        "content": system_prompt
                    },
                    *conversation_messages,
                ],
            }
            if is_openai_reasoning_family:
                # GPT-5 / o-series reasoning models use max_completion_tokens and reject
                # sampling params (temperature/top_p) unless reasoning_effort is explicitly none
                chat_params["max_completion_tokens"] = settings.api_max_output_tokens
                if api_reasoning_effort:
                    chat_params["reasoning_effort"] = api_reasoning_effort
            else:
                chat_params["max_tokens"] = settings.api_max_output_tokens
                chat_params["temperature"] = api_temperature
                chat_params["top_p"] = 1
            upstream = await api_client.chat.completions.create(**chat_params)
    except Exception as e:
        _logger.error(f"OpenAI API error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"OpenAI API error: {str(e)}"
        )

    async def text_chunks():
        async for event in upstream:
            if api_style == "responses":
                if event.type == "response.output_text.delta":
                    yield event.delta
                elif event.type == "error":
                    raise RuntimeError(event.message or "upstream error")
                elif event.type in ("response.failed", "response.incomplete"):
                    reason = ""
                    resp_obj = getattr(event, "response", None)
                    incomplete_details = getattr(resp_obj, "incomplete_details", None)
                    if incomplete_details:
                        reason = getattr(incomplete_details, "reason", "") or ""
                    if reason == "max_output_tokens":
                        raise RuntimeError("模型输出达到最大 token 限制，内容已截断")
                    suffix = f" ({reason})" if reason else ""
                    raise RuntimeError(f"upstream response {event.type.split('.')[-1]}{suffix}")
                continue
            if event.choices and event.choices[0].delta and event.choices[0].delta.content:
                yield event.choices[0].delta.content
            if event.choices and event.choices[0].finish_reason == "length":
                raise RuntimeError("upstream output truncated")

    async def get_openai_generator():
        try:
            async for chunk in text_chunks():
                yield f"data: {json.dumps(chunk)}\n\n"
        except Exception as e:
            _logger.error(f"Streaming error: {e}")
            yield f"event: FatalError\ndata: {str(e).replace(chr(10), ' ')}\n\n"

    return StreamingResponse(get_openai_generator(), media_type='text/event-stream')
