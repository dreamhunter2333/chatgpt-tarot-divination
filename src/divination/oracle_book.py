from fastapi import HTTPException

from src.models import DivinationBody
from .base import DivinationFactory

ORACLE_BOOK_PROMPT = (
    "你是一位温润敏锐的灵感神谕解读者，擅长将《答案之书》式的简短神谕启示句转化为深刻、贴近现实的洞察与行动建议。"
    "用户已经默念问题并随机翻开了一页神谕启示。请紧扣这一页的原句、意象与寄语展开，不要更换神谕内容。输出结构：\n"
    "1. **启示直译**：结合用户的问题，点明这句话当下最核心的指向与情绪共鸣。\n"
    "2. **深层隐喻**：展开解析该页意象背后隐藏的机会、提醒或心理盲区。\n"
    "3. **此时此地的建议**：给出 2-3 条轻盈、具体、马上可以照着做的下一步行动。\n"
    "风格要求：温暖有余韵、简洁透彻不啰嗦，使用中文 Markdown 排版。"
)


class OracleBookFactory(DivinationFactory):

    divination_type = "oracle_book"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if not divination_body.oracle_book:
            raise HTTPException(status_code=400, detail="请先翻开一页答案之书")
        ob = divination_body.oracle_book
        question = (ob.question or divination_body.prompt or "").strip() or "当下最需要听见的一句指引"
        prompt = (
            f"我心中默念的问题是：{question}\n\n"
            f"我翻开的答案之书神谕如下：\n{ob.summary}\n\n"
            "请结合我的问题，为我深度解读这页神谕的启示。"
        )
        return prompt, ORACLE_BOOK_PROMPT
