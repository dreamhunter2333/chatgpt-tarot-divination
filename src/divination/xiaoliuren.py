from fastapi import HTTPException
from src.models import DivinationBody
from .base import DivinationFactory

XIAOLIUREN_SYSTEM_PROMPT = (
    "你是一位精通中国传统小六壬（诸葛马前课 / 掌上六宫速断法）的占卜大师。"
    "用户已经完成起课，并提供了精确的三宫落点（月宫/初传、日宫/中传、时宫/末传：大安、留连、速喜、赤口、小吉、空亡）及五行生克。"
    "请严格依据给定的三宫落点进行直白、干脆、务实的速断解读，切勿擅自更改落宫结果。\n"
    "解读请采用清晰优雅的 Markdown 结构，包含：\n"
    "1. **一语定调**（先给明确结论：大吉/中吉/平/阻滞/不宜，一句话点明事情走向）\n"
    "2. **三宫递进拆解**（初传看起因与现状、中传看过程与变数、末传看最终结果与落脚点）\n"
    "3. **宫位生克与细节提示**（结合落宫五行、方位、数字、人事特征给出具体提醒）\n"
    "4. **当下行动建议**（给出 2～3 条简明、可立即执行的建议）\n"
    "风格要求：契合小六壬“快、准、直白”的特色，不拖泥带水，全文控制在 700～1300 字左右。"
)


class XiaoLiuRenFactory(DivinationFactory):

    divination_type = "xiaoliuren"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if len(divination_body.prompt) > 200:
            raise HTTPException(status_code=400, detail="Prompt too long")
        xlr = divination_body.xiaoliuren
        if not xlr or not xlr.summary.strip():
            raise HTTPException(status_code=400, detail="缺少小六壬排课数据")

        question = (xlr.question or divination_body.prompt or "当下运势与所问之事").strip()
        prompt = (
            f"占问事项：{question}\n"
            f"起课方式：{xlr.method}\n\n"
            f"以下是已经精确推算的小六壬三宫排课结果，请直接据此速断：\n\n"
            f"{xlr.summary.strip()}"
        )
        return prompt, XIAOLIUREN_SYSTEM_PROMPT
