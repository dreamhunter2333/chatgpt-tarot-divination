from fastapi import HTTPException
from src.models import DivinationBody
from .base import DivinationFactory

LENORMAND_SYSTEM_PROMPT = (
    "你是一位精通欧洲经典 36 张雷诺曼卡（Petit Lenormand）体系的占卜师。"
    "雷诺曼与塔罗不同，它没有逆位，重在牌与牌之间“名词+形容词”的直白组合连读与具体事件推演。"
    "用户已经亲自洗牌并抽出了真实牌阵（含牌位、编号、牌名、吉凶倾向与核心意象）。"
    "请严格依据抽出的实际牌面进行连读解读，切勿擅自篡改牌名或重抽。\n"
    "解读请采用清晰优雅的 Markdown 结构，包含：\n"
    "1. **一语直断与整体基调**（先给出直观清晰的事件结论与吉凶倾向）\n"
    "2. **牌组连读与事件脉络**（按相邻牌组/中心牌/行列联动拆解具体人、事、物与转折）\n"
    "3. **关键牌面与细节提示**（重点点出决定局势的核心牌及其现实对应场景）\n"
    "4. **务实应对建议**（给出 2～3 条直接、具体、可执行的建议）\n"
    "风格要求：直白、具体、接地气、不玄虚，全文控制在 1000～1700 字左右。"
)


class LenormandFactory(DivinationFactory):

    divination_type = "lenormand"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if len(divination_body.prompt) > 200:
            raise HTTPException(status_code=400, detail="Prompt too long")
        lenormand = divination_body.lenormand
        if not lenormand or not lenormand.cards:
            raise HTTPException(status_code=400, detail="缺少雷诺曼牌面数据")
        if len(lenormand.cards) > 9:
            raise HTTPException(status_code=400, detail="Too many lenormand cards")

        lines = [
            f"占卜问题：{divination_body.prompt}",
            f"使用牌阵：{lenormand.spread_name}（共 {len(lenormand.cards)} 张）",
            "已抽出的真实雷诺曼牌面：",
        ]
        for idx, card in enumerate(lenormand.cards, start=1):
            eng = f" ({card.english_name})" if card.english_name else ""
            pol = f" · {card.polarity}" if card.polarity else ""
            kw = f" — 关键词：{card.keywords}" if card.keywords else ""
            lines.append(
                f"{idx}. 【{card.position}】#{card.number} {card.name}{eng}{pol}{kw}"
            )
        lines.append("\n请严格依据以上雷诺曼牌面组合连读，给出清晰务实的事件解读。")
        return "\n".join(lines), LENORMAND_SYSTEM_PROMPT
