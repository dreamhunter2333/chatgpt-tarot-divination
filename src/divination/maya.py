from fastapi import HTTPException

from src.models import DivinationBody
from .base import DivinationFactory

MAYA_PROMPT = (
    "你是一位精通玛雅历（十三月亮历 / 卓尔金历 Tzolkin Kin）与现代能量心理学的导师。"
    "用户已经提供了根据公历生日精准排算出的主印记（Kin 编号、太阳图腾、银河调性）、所在波符，"
    "以及能量十字合盘（指引位、支持位、挑战位、隐藏推动位）。"
    "请严格以用户给出的排盘数据为准，切勿自行重新计算或更改 Kin 编号。输出结构：\n"
    "1. **主印记画像**：深度解读「调性 + 主图腾」赋予的天赋底色、外在气质与核心使命。\n"
    "2. **波符潜意识**：解析所在波符带来的深层人生课题与底层驱动力。\n"
    "3. **四维能量十字**：逐一剖析指引（方向）、支持（盟友）、挑战（功课）、隐藏推动（爆发潜能）如何协同运作。\n"
    "4. **天赋落地与调频建议**：结合用户关注方向，给出 3 条日常可实践的能量调频与事业/关系建议。\n"
    "风格要求：温暖透彻、兼具神秘美感与现代心理学视角，使用中文 Markdown 排版。"
)


class MayaFactory(DivinationFactory):

    divination_type = "maya"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if not divination_body.maya:
            raise HTTPException(status_code=400, detail="请提供出生日期以排算玛雅历")
        maya = divination_body.maya
        focus = (maya.focus or divination_body.prompt or "").strip() or "天赋使命、事业方向与人际能量"
        prompt = (
            f"以下是我的玛雅卓尔金历排盘数据：\n{maya.summary}\n\n"
            f"我希望重点了解：{focus}\n\n"
            "请据此为我完整解读我的玛雅 Kin 能量图腾与人生调频指南。"
        )
        return prompt, MAYA_PROMPT
