from fastapi import HTTPException
from src.models import DivinationBody
from .base import DivinationFactory

ALMANAC_SYSTEM_PROMPT = (
    "你是一位精通中国传统通书择吉（《协纪辨方书》与民俗黄历）的择日顾问。"
    "用户已经提供了精确计算好的当日黄历信息（公历、农历、干支、每日宜忌、冲煞、彭祖百忌及场景筛选结果）。"
    "请严格依据给定的黄历数据进行解读，切勿自行篡改宜忌与冲煞。\n"
    "解读请采用清晰优雅的 Markdown 结构，包含：\n"
    "1. **当日吉凶总评**（围绕用户所办事项，明确说明当日是否适宜及整体气象）\n"
    "2. **宜忌与冲煞提示**（解释相关宜忌条目、冲煞生肖注意事项及方位建议）\n"
    "3. **黄金时辰与行事节奏**（建议当日更适合办事的时间段与礼节细节）\n"
    "4. **务实贴士**（给出 2～3 条平和理性、可落地的筹备建议）\n"
    "全文控制在 800～1400 字左右，语气温和务实。"
)


class AlmanacFactory(DivinationFactory):

    divination_type = "almanac"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if len(divination_body.prompt) > 200:
            raise HTTPException(status_code=400, detail="Prompt too long")
        al = divination_body.almanac
        if not al or not al.summary.strip():
            raise HTTPException(status_code=400, detail="缺少黄历择吉数据")

        scene = al.scene.strip() if al.scene else "综合日常行事"
        prompt = (
            f"择吉场景/事项：{scene}\n"
            f"所选日期：{al.date}\n\n"
            f"以下是精确排算的黄历数据，请据此给出择吉解读与建议：\n\n"
            f"{al.summary.strip()}"
        )
        return prompt, ALMANAC_SYSTEM_PROMPT
