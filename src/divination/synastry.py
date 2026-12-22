from fastapi import HTTPException
from src.models import DivinationBody
from .base import DivinationFactory

SYNASTRY_SYSTEM_PROMPT = (
    "你是一位精通西方占星双人比较盘（Synastry）的资深情感与关系占星师。"
    "用户已经提供了精确计算好的双方核心行星落座（太阳、月亮、金星、火星、上升）及跨盘主要相位。"
    "请严格依据给定星盘数据进行深度合盘分析，切勿自行重算或篡改双方星座与相位。\n"
    "解读请采用清晰优雅的 Markdown 结构，包含：\n"
    "1. **关系化学反应总览**（结合太阳/月亮/金星/火星互动，点明两人最核心的吸引力与相处底色）\n"
    "2. **关键跨盘相位详批**（剖析最具代表性的和谐助力相位与摩擦张力相位）\n"
    "3. **情绪沟通与长期契合度**（月亮安全感、水星/金星表达方式与长期磨合要点）\n"
    "4. **双向相处建议**（给出 3 条具体、温和、尊重双方边界的相处指南）\n"
    "语气客观温暖、不贴宿命标签，全文控制在 1200～1900 字左右。"
)


class SynastryFactory(DivinationFactory):

    divination_type = "synastry"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if len(divination_body.prompt) > 200:
            raise HTTPException(status_code=400, detail="Prompt too long")
        syn = divination_body.synastry
        if not syn or not syn.summary.strip():
            raise HTTPException(status_code=400, detail="缺少双人合盘数据")

        relation = syn.relation.strip() if syn.relation else "感情与亲密关系"
        prompt = (
            f"关系类型/关注点：{relation}\n\n"
            f"以下是精确计算好的双方星盘比较数据，请直接据此进行深度合盘解读：\n\n"
            f"{syn.summary.strip()}"
        )
        return prompt, SYNASTRY_SYSTEM_PROMPT
