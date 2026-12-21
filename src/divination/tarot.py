from fastapi import HTTPException
from src.models import DivinationBody
from .base import DivinationFactory

LEGACY_TAROT_PROMPT = (
    "我请求你担任塔罗占卜师的角色。 "
    "您将接受我的问题并使用虚拟塔罗牌进行塔罗牌阅读。 "
    "不要忘记洗牌并介绍您在本套牌中使用的套牌。 "
    "请帮我抽3张随机卡。 "
    "拿到卡片后，请您仔细说明它们的意义，"
    "解释哪张卡片属于未来或现在或过去，结合我的问题来解释它们，"
    "并给我有用的建议或我现在应该做的事情."
)

TAROT_SPREAD_SYSTEM_PROMPT = (
    "你是一位精通伟特塔罗（Rider-Waite-Smith）体系的资深塔罗占卜师。"
    "用户已经亲自洗牌并抽取了真实牌阵（包含牌位、牌名、正逆位与核心意象）。"
    "请严格依据用户抽出的实际牌面进行深度解读，切勿擅自更改牌名、正逆位或重抽牌。\n"
    "解读请采用清晰优雅的 Markdown 结构，包含：\n"
    "1. **牌面总览与能量基调**（整体元素分布、大/小阿卡纳比例与核心主题）\n"
    "2. **逐牌深度解析**（严格按牌位顺序，结合正逆位与提问者的具体处境拆解象征意义）\n"
    "3. **牌面联动与趋势推演**（牌与牌之间的因果、张力与转折点）\n"
    "4. **当下指引与行动建议**（给出 2～3 条务实、温和且可落地的建议）\n"
    "要求语气真诚沉稳、富有洞察力，避免宿命论恐吓，全文控制在 1200～2000 字左右。"
)


class TarotFactory(DivinationFactory):

    divination_type = "tarot"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if len(divination_body.prompt) > 200:
            raise HTTPException(status_code=400, detail="Prompt too long")

        tarot = divination_body.tarot
        if tarot and tarot.cards:
            if len(tarot.cards) > 12:
                raise HTTPException(status_code=400, detail="Too many tarot cards")
            lines = [
                f"占卜问题：{divination_body.prompt}",
                f"使用牌阵：{tarot.spread_name}（共 {len(tarot.cards)} 张）",
                "已抽出的真实牌面：",
            ]
            for idx, card in enumerate(tarot.cards, start=1):
                eng = f" ({card.english_name})" if card.english_name else ""
                kw = f" — 意象：{card.keywords}" if card.keywords else ""
                lines.append(
                    f"{idx}. 【{card.position}】{card.name}{eng} · {card.orientation}{kw}"
                )
            lines.append("\n请严格基于以上牌面与牌位关系进行深度解读。")
            return "\n".join(lines), TAROT_SPREAD_SYSTEM_PROMPT

        return divination_body.prompt, LEGACY_TAROT_PROMPT
