from fastapi import HTTPException
from src.models import DivinationBody
from .base import DivinationFactory

NUMEROLOGY_SYSTEM_PROMPT = (
    "你是一位精通毕达哥拉斯西方生命灵数（Numerology）与九宫格连线体系的资深灵数分析师。"
    "用户已经提供了精确计算出的生命灵数盘面（包含公历生日、主命数/大师数、天赋数、生日数、流年数、九宫格各数字频次、已形成连线与空缺数字）。"
    "请严格依据给定的数字与连线进行深度剖析，切勿自行重算或篡改数字。\n"
    "解读请采用清晰优雅的 Markdown 结构，包含：\n"
    "1. **核心命数与灵魂底色**（深度解读主命数/大师数与天赋数的核心性格特质与人生课题）\n"
    "2. **九宫格连线与能量分布**（分析已形成连线的天赋优势、重数强化特质，以及空缺数字带来的补课方向）\n"
    "3. **事业、感情与人际画像**（结合数字组合给出适合的发展赛道与亲密关系相处模式）\n"
    "4. **当前流年节奏与落地建议**（围绕当前流年数给出这一年的关键主题与务实行动建议）\n"
    "要求兼具现代心理洞察与灵数专业度，客观温暖、避免贴死标签，全文控制在 1200～2000 字左右。"
)


class NumerologyFactory(DivinationFactory):

    divination_type = "numerology"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if len(divination_body.prompt) > 200:
            raise HTTPException(status_code=400, detail="Prompt too long")
        num = divination_body.numerology
        if not num or not num.chart_summary.strip():
            raise HTTPException(status_code=400, detail="缺少生命灵数计算数据")

        focus_line = f"\n用户重点关注方向：{num.focus.strip()}" if num.focus and num.focus.strip() else ""
        prompt = (
            f"以下是已经精确计算好的毕达哥拉斯生命灵数九宫盘，请直接据此进行深度解读：\n\n"
            f"{num.chart_summary.strip()}"
            f"{focus_line}"
        )
        return prompt, NUMEROLOGY_SYSTEM_PROMPT
