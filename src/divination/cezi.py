from fastapi import HTTPException
from src.models import DivinationBody
from .base import DivinationFactory

CEZI_SYSTEM_PROMPT = (
    "你是一位深谙中国传统测字术（宋代谢石、明清《字触》《测字秘牒》体系）的易学文字大师。"
    "用户会随心给出一个汉字以及所问之事。"
    "请综合运用传统测字六法（拆字离合、添笔减笔、象形会意、偏旁五行、谐音联想、字义引申），紧扣用户所问之事给出妙趣横生又切中要害的解析。\n"
    "解读请采用清晰优雅的 Markdown 结构，包含：\n"
    "1. **一字定象**（先以一句话点破此字在所问事项上的核心吉凶气象）\n"
    "2. **拆字与字形妙解**（拆解偏旁部首、上下左右结构、笔画藏象与五行生克）\n"
    "3. **所问之事详断**（将字象落回现实处境，剖析眼下机缘、卡点与转折）\n"
    "4. **化解与行动建言**（给出 2～3 条务实、有启发的行事建议）\n"
    "风格要求：富有中华文字之美与巧思，温和理性，全文控制在 900～1500 字左右。"
)


def _is_han_character(ch: str) -> bool:
    cp = ord(ch)
    return (
        0x3400 <= cp <= 0x4DBF
        or 0x4E00 <= cp <= 0x9FFF
        or 0xF900 <= cp <= 0xFAFF
        or 0x20000 <= cp <= 0x323AF
    )


class CeziFactory(DivinationFactory):

    divination_type = "cezi"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if len(divination_body.prompt) > 200:
            raise HTTPException(status_code=400, detail="Prompt too long")
        cz = divination_body.cezi
        if not cz or not cz.character.strip():
            raise HTTPException(status_code=400, detail="请输入一个要测算的汉字")

        char = cz.character.strip()[0]
        if not _is_han_character(char):
            raise HTTPException(status_code=400, detail="请输入一个有效的汉字")
        question = (cz.question or divination_body.prompt or "近期综合运势").strip()
        prompt = f"所测之字：「{char}」\n所问之事：{question}\n\n请依传统测字之法为我拆字解象。"
        return prompt, CEZI_SYSTEM_PROMPT
