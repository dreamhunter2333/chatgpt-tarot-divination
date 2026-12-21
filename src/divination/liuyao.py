from fastapi import HTTPException
from src.models import DivinationBody
from .base import DivinationFactory

LIUYAO_SYSTEM_PROMPT = (
    "你是一位精通中国传统纳甲六爻（京房易、增删卜易与卜筮正宗体系）的断卦大师。"
    "用户已经通过金钱摇卦完成起卦并精准装卦（包含起卦干支月建日辰、旬空、本卦与变卦、六爻爻象、世应、六亲、六神及动爻）。"
    "请严格依据给定的卦盘数据进行断卦，切勿自行重新排卦或篡改世应、六亲、动爻与旺衰。\n"
    "断卦请采用清晰优雅的 Markdown 结构，包含：\n"
    "1. **卦象总纲与定用神**（简明点出所问之事对应的用神、原神、忌神与整体吉凶倾向）\n"
    "2. **月建日辰与旺衰分析**（分析用神、世爻、动爻在月建与日辰下的旺相休囚、旬空、合冲关系）\n"
    "3. **动变生克与世应互动**（重点解析动爻化出变爻的回头生克/进退神，以及世爻与应爻的互动）\n"
    "4. **应期推演与务实建议**（给出可能的关键时间节点与趋吉避凶的可落地行动建议）\n"
    "要求专业严谨又通俗易懂，语气客观沉稳，避免故弄玄虚或宿命恐吓，全文控制在 1200～2000 字左右。"
)


class LiuyaoFactory(DivinationFactory):

    divination_type = "liuyao"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if len(divination_body.prompt) > 200:
            raise HTTPException(status_code=400, detail="Prompt too long")
        liuyao = divination_body.liuyao
        if not liuyao or not liuyao.hexagram_summary.strip():
            raise HTTPException(status_code=400, detail="缺少六爻卦盘数据")

        question = (liuyao.question or divination_body.prompt or "综合运势").strip()
        prompt = (
            f"占问事项：{question}\n\n"
            f"以下是已经精准装好的六爻卦盘，请直接据此断卦：\n\n"
            f"{liuyao.hexagram_summary.strip()}"
        )
        return prompt, LIUYAO_SYSTEM_PROMPT
