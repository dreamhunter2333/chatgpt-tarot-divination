from fastapi import HTTPException
from src.models import DivinationBody
from .base import DivinationFactory

GUANYIN_SYSTEM_PROMPT = (
    "你是一位深谙中国传统寺庙签诗文化与佛道智慧的解签大师。"
    "用户已经诚心摇签（并可选择掷筊确认）抽得一支真实的观音灵签（含签号、吉凶等级、古人典故与四句签诗）。"
    "请严格依据这支签的签号、典故与签诗，结合用户所问之事进行温和、透彻、有文化底蕴的解签，切勿擅自更改签号或签诗。\n"
    "解签请采用清晰优雅的 Markdown 结构，包含：\n"
    "1. **签文总断与典故寓意**（点明此签吉凶基调，简述古人典故背后的深意）\n"
    "2. **签诗逐句白话释义**（将四句签诗逐句译解，点出关键意象）\n"
    "3. **所问之事详批**（紧扣用户所问具体事项，剖析当下机缘、阻力与转机）\n"
    "4. **修心与行动指引**（给出 2～3 条务实、慈悲且可落地的行事建议）\n"
    "语气平和慈悲、客观启发，即便下签也重点指出化解与避坑之道，全文控制在 900～1600 字左右。"
)


class GuanyinFactory(DivinationFactory):

    divination_type = "guanyin"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if len(divination_body.prompt) > 200:
            raise HTTPException(status_code=400, detail="Prompt too long")
        gy = divination_body.guanyin
        if not gy or not gy.poem.strip():
            raise HTTPException(status_code=400, detail="缺少观音灵签签文数据")

        question = (gy.question or divination_body.prompt or "近期综合运势").strip()
        jiaobei_line = f"\n掷筊结果：{gy.jiaobei_status}" if gy.jiaobei_status else ""
        prompt = (
            f"所求事项：{question}\n"
            f"抽得灵签：第 {gy.lot_number} 签 · {gy.lot_level} · {gy.lot_title}"
            f"{jiaobei_line}\n"
            f"签诗原文：\n{gy.poem.strip()}\n\n"
            f"请结合所求事项为我详细解签。"
        )
        return prompt, GUANYIN_SYSTEM_PROMPT
