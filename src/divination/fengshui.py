from fastapi import HTTPException

from src.models import DivinationBody
from .base import DivinationFactory

FENGSHUI_PROMPT = (
    "你是一位精通传统八宅风水、宅命相配与现代人居/办公环境心理学的空间布局顾问。"
    "用户已经提供了根据出生年份与性别精准排算出的本命卦（东四命/西四命）、房屋/工位坐向及八方位游年八星（生气、天医、延年、伏位、祸害、六煞、五鬼、绝命）排盘数据。"
    "请严格以用户提供的排盘数据为准，切勿自行更改本命卦或方位吉凶。输出结构：\n"
    "1. **宅命契合总评**：解读本命卦与当前坐向的契合度与整体气场底色。\n"
    "2. **核心吉位赋能**（财位生气、贵人天医、人缘延年、文昌伏位）：结合用户场景（居家/办公工位/书房），给出具体好用的布置建议（采光、绿植、动线、收纳，避免封建迷信恐吓）。\n"
    "3. **凶位温和化解**：针对五鬼、绝命、六煞、祸害所在方位，给出实用、现代、低成本的规避与整洁调理方案。\n"
    "4. **立刻可做的 3 个小调整**：给出今天花 10 分钟就能落地的空间优化清单。\n"
    "风格要求：通透实用、结合现代空间美学与传统八宅理法，使用中文 Markdown 排版。"
)


class FengshuiFactory(DivinationFactory):

    divination_type = "fengshui"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if not divination_body.fengshui:
            raise HTTPException(status_code=400, detail="请先排布八宅风水方位图")
        fs = divination_body.fengshui
        question = (fs.question or divination_body.prompt or "").strip() or "提升整体运势、财位与工作效率"
        prompt = (
            f"以下是我的八宅风水命卦与空间坐向排盘：\n{fs.summary}\n\n"
            f"我希望重点优化：{question}\n\n"
            "请结合这份八方位吉凶图，为我提供清晰实用的空间布局建议。"
        )
        return prompt, FENGSHUI_PROMPT
