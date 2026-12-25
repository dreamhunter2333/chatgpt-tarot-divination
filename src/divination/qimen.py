from fastapi import HTTPException

from src.models import DivinationBody
from .base import DivinationFactory

QIMEN_PROMPT = (
    "你是一位精通传统时家转盘奇门遁甲（拆补法）的资深易学大师。"
    "用户已经提供了根据起局时间精确排布好的四柱干支、节气阴阳遁局、旬首、值符星、值使门、"
    "以及完整的九宫八神、九星、八门、天盘干、地盘干、空亡与马星落宫数据。"
    "请严格依据用户给出的排盘数据断局，切勿自行改动局数或重新排盘。输出结构：\n"
    "1. **格局总断**：结合日干（求测人）与时干（所测之事）落宫生克、值符值使状态，一针见血给出整体吉凶与主趋势。\n"
    "2. **核心用神拆解**：重点剖析日干落宫、时干落宫及对应事类用神（如事业看开门、财运看生门/戊、感情看六合等）的星门神仪组合与克应。\n"
    "3. **应期与方位**：结合空亡、马星与旺衰，指出关键时间节点与有利/需避开的方位。\n"
    "4. **破局策谋**：奇门贵在运筹帷幄，给出 3 条具体可落地的行动策略与注意事项。\n"
    "风格要求：理法严谨、深入浅出、重在实用决策，使用中文 Markdown 排版。"
)


class QimenFactory(DivinationFactory):

    divination_type = "qimen"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if not divination_body.qimen:
            raise HTTPException(status_code=400, detail="请先起奇门遁甲局")
        qimen = divination_body.qimen
        question = (qimen.question or divination_body.prompt or "").strip() or "问当下大势、关键机遇与趋吉避凶方位"
        prompt = (
            f"所测之事：{question}\n\n"
            f"以下是精确排布的时家转盘奇门遁甲局：\n{qimen.summary}\n\n"
            "请结合我所测之事与这份奇门九宫排盘，为我做出详尽透彻的断局与运筹建议。"
        )
        return prompt, QIMEN_PROMPT
