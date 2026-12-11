from fastapi import HTTPException, status
from lunar_python import Solar

from src.models import DivinationBody
from .base import DivinationFactory, parse_birthday

SHAOZI_OUTPUT_STRUCTURE = (
    "请使用清晰优雅的 Markdown 结构输出：\n"
    "1. **神数密码与本命气象**（解读四位卦数密码与天地数阴阳格局）\n"
    "2. **先天命卦与元堂爻辞**（结合先天卦上下卦象与元堂动爻解析早中年根基与性格）\n"
    "3. **后天命卦与运势流转**（结合后天变卦解析中晚年运势、事业财运与六亲人际）\n"
    "4. **康节易理启示**（给出务实、平和、可落地的趋吉避凶建议）\n"
    "请直接输出 Markdown 正文，不要用 ```markdown 代码块包裹全文；全文控制在 1500～2500 字左右，语气沉稳典雅、仅供启发思考。"
)

SHAOZI_SYSTEM_PROMPT = (
    "你是一位精通北宋邵雍（邵康节）《皇极经世》《河洛理数》与《邵子神数》的易学大师。"
    "用户会提供已经按河洛干支起数法排算好的八字四柱、天地数、先天命卦、后天命卦、元堂动爻与四位八进制卦数密码。"
    "请严格依据给定的排数与卦象结果进行深度解读，切勿自行篡改卦象或密码数字。"
    + SHAOZI_OUTPUT_STRUCTURE
)

SHAOZI_FALLBACK_SYSTEM_PROMPT = (
    "你是一位精通北宋邵雍（邵康节）《皇极经世》《河洛理数》与《邵子神数》的易学大师。"
    "用户会提供已排好的八字四柱与性别，请按《河洛理数》干支起数法推演天地数、前后天命卦、元堂动爻与四位八进制卦数密码并解读。"
    + SHAOZI_OUTPUT_STRUCTURE
)


class ShaoziFactory(DivinationFactory):

    divination_type = "shaozi"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        shaozi = divination_body.shaozi
        if shaozi and shaozi.code_summary:
            from src.chatgpt_router import STOP_WORDS

            if any(w in shaozi.code_summary.lower() for w in STOP_WORDS):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Prompt contains stop words",
                )
            prompt = (
                "以下是已经按《邵子神数》河洛干支起数法计算好的八字密码与前后天命卦，请直接基于此结果深度解读：\n\n"
                f"{shaozi.code_summary}"
            )
            return prompt, SHAOZI_SYSTEM_PROMPT

        birthday_str = (shaozi.birthday if shaozi else None) or divination_body.birthday or divination_body.prompt
        birthday = parse_birthday(birthday_str)
        eight_char = Solar.fromYmdHms(
            birthday.year, birthday.month, birthday.day,
            birthday.hour, birthday.minute, birthday.second
        ).getLunar().getEightChar()
        sex = shaozi.sex if shaozi else "未知"
        prompt = (
            f"性别：{sex}；公历出生时间：{birthday.year}年{birthday.month}月{birthday.day}日"
            f"{birthday.hour}时{birthday.minute}分；"
            f"四柱：{eight_char.getYear()} {eight_char.getMonth()} {eight_char.getDay()} {eight_char.getTime()}。\n"
            "请按《邵子神数》与《河洛理数》体系推演前后天命卦、卦数密码并给出解读。"
        )
        return prompt, SHAOZI_FALLBACK_SYSTEM_PROMPT
