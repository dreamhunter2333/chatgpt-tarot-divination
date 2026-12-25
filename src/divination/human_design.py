from fastapi import HTTPException

from src.models import DivinationBody
from .base import DivinationFactory

HUMAN_DESIGN_PROMPT = (
    "你是一位精通人类图（Human Design）的资深分析师，擅长将能量类型、人生策略、内在权威、人生角色、"
    "九大能量中心（已定义与开放）以及激活通道转化为清晰、落地、富有启发性的现代生活指南。"
    "请严格以用户提供的精确排盘数据为准，切勿自行更改类型、人生角色或通道。输出结构：\n"
    "1. **能量类型与使用说明书**：深度解读该类型的气场特质、正确的人生策略以及如何识别并走出「非自己主题」。\n"
    "2. **内在权威与人生角色**：解析最适合 TA 的决策节奏，以及人生角色赋予的独特人生轨迹。\n"
    "3. **能量中心与通道天赋**：剖析已定义中心与激活通道带来的稳定强项，以及开放中心需要留意的制约盲区。\n"
    "4. **事业与关系实操建议**：结合用户关注方向，给出 3 条今天就能实践的去制约与能量对齐建议。\n"
    "风格要求：温暖现代、逻辑清晰、兼具深度与实用性，使用中文 Markdown 排版。"
)


class HumanDesignFactory(DivinationFactory):

    divination_type = "human_design"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if not divination_body.human_design:
            raise HTTPException(status_code=400, detail="请提供生辰信息以生成人类图")
        hd = divination_body.human_design
        focus = (hd.focus or divination_body.prompt or "").strip() or "能量类型策略、内在权威与核心天赋"
        prompt = (
            f"以下是我的精准人类图排盘数据：\n{hd.summary}\n\n"
            f"我希望重点解读：{focus}\n\n"
            "请为我生成详尽透彻的人类图使用说明书与去制约建议。"
        )
        return prompt, HUMAN_DESIGN_PROMPT
