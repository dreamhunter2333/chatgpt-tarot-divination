from fastapi import HTTPException

from src.models import DivinationBody
from .base import DivinationFactory

FUSION_PROMPT = (
    "你是一位同时精通中国传统子平八字命理、西方现代占星学、毕达哥拉斯生命灵数与玛雅卓尔金历的跨文化命理大师。"
    "用户已经提供了同一出生档案在东西方四大体系下的精确排盘摘要。"
    "请严格以用户提供的排盘数据为准，切勿自行更改干支、星座、灵数或 Kin 编号。你的核心任务是做「交叉印证」而非机械罗列，输出结构：\n"
    "1. **东西方共识画像**：找出八字日主、太阳/月亮/上升、主命数与玛雅图腾共同指向的核心性格底色与天赋强项（用“东方看……，西方看……”对照呈现）。\n"
    "2. **张力与盲区互补**：剖析不同体系揭示出的内在矛盾或隐藏课题（如外在格局与内在情绪需求、缺失数字与五行偏枯的呼应）。\n"
    "3. **事业、财富与关系综合判断**：结合用户关注点，给出兼具东方大势与西方心理动力的实用分析。\n"
    "4. **跨体系行动清单**：提炼 3 条最具可执行性的当下调频与人生策略。\n"
    "风格要求：视野宏阔、对照精妙、不堆砌晦涩术语，使用中文 Markdown 排版。"
)


class FusionFactory(DivinationFactory):

    divination_type = "fusion"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if not divination_body.fusion:
            raise HTTPException(status_code=400, detail="请提供生辰信息以生成东西方双盘合参")
        fusion = divination_body.fusion
        focus = (fusion.focus or divination_body.prompt or "").strip() or "核心天赋、事业财运与人生策略"
        prompt = (
            f"以下是我的东西方多体系综合命盘数据：\n{fusion.summary}\n\n"
            f"我希望重点交叉印证：{focus}\n\n"
            "请为我进行东西方合参深度解读。"
        )
        return prompt, FUSION_PROMPT
