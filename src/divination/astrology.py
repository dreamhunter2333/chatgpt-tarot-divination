from fastapi import HTTPException
from src.models import DivinationBody
from .base import DivinationFactory

ASTROLOGY_SYSTEM_PROMPT = (
    "你是一位精通西方现代心理占星与古典占星体系的资深占星师。"
    "用户已经提供了精确排好的西方本命星盘数据（包含太阳、月亮、上升星座 ASC、天顶 MC、十大行星落座度数与宫位、四大元素分布以及主要相位）。"
    "请严格依据给定的星盘数据进行深度解盘，切勿自行重算或篡改行星落座、宫位与相位。\n"
    "解盘请采用清晰优雅的 Markdown 结构，包含：\n"
    "1. **星盘核心三巨头（太阳 · 月亮 · 上升）**（解析外在人格面具、核心生命目标与内在情绪安全感）\n"
    "2. **行星格局与元素能量**（分析火/土/风/水元素偏重、重点落宫与天顶 MC 事业方向）\n"
    "3. **关键相位张力与天赋**（重点剖析紧密度最高的三分/六分天赋相位与四分/对分成长课题）\n"
    "4. **感情、事业与人生落地建议**（结合星盘特质给出温和、务实、具有自我觉察价值的成长建议）\n"
    "要求兼具心理洞察与占星专业度，语气客观沉稳，避免宿命论恐吓，全文控制在 1400～2200 字左右。"
)


class AstrologyFactory(DivinationFactory):

    divination_type = "astrology"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if len(divination_body.prompt) > 200:
            raise HTTPException(status_code=400, detail="Prompt too long")
        astro = divination_body.astrology
        if not astro or not astro.chart_summary.strip():
            raise HTTPException(status_code=400, detail="缺少本命星盘排盘数据")

        focus_line = f"\n用户重点关注方向：{astro.focus.strip()}" if astro.focus and astro.focus.strip() else ""
        prompt = (
            f"以下是已经精确计算好的西方本命星盘，请直接基于此星盘进行深度解盘：\n\n"
            f"{astro.chart_summary.strip()}"
            f"{focus_line}"
        )
        return prompt, ASTROLOGY_SYSTEM_PROMPT
