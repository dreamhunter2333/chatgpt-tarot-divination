from fastapi import HTTPException

from src.models import DivinationBody
from .base import DivinationFactory

ASTRO_DICE_PROMPT = (
    "你是一位精通西方现代占星与占星骰子（Astrological Dice）速断的资深占星师。"
    "占星骰子由三颗 12 面骰组成：行星（代表核心驱动力与主角能量）、星座（代表运作方式与风格态度）、"
    "宫位（代表事件发生的具体领域与舞台）。"
    "请严格依据用户投出的三枚真实骰面组合进行深度直断，不要更改骰面。输出结构：\n"
    "1. **骰象总断**：用简明有力的一段话给出核心结论与趋势定性。\n"
    "2. **三骰拆解**：分别解析行星能量、星座表达方式（含入庙/落陷或元素特质）与宫位落点场景。\n"
    "3. **联动化学反应**：将三者合参（例如「某星落在某座、作用于某宫」的真实生活映射）。\n"
    "4. **行动指引**：给出 2-3 条当下最务实的应对建议与需要留意的盲区。\n"
    "风格要求：精准直白、逻辑清晰、富有洞察力，使用中文 Markdown 排版。"
)


class AstroDiceFactory(DivinationFactory):

    divination_type = "astro_dice"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if not divination_body.astro_dice:
            raise HTTPException(status_code=400, detail="请先投掷占星骰子")
        dice = divination_body.astro_dice
        question = (dice.question or divination_body.prompt or "").strip() or "近期最需要留意的契机与指引"
        prompt = (
            f"我的问题是：{question}\n\n"
            f"本次真实投掷出的占星骰子组合如下：\n{dice.summary}\n\n"
            "请结合我的问题与这组行星、星座、宫位骰象，为我做出清晰透彻的占星骰子解读。"
        )
        return prompt, ASTRO_DICE_PROMPT
