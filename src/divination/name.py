from fastapi import HTTPException
from lunar_python import Solar

from src.models import DivinationBody
from .base import DivinationFactory, parse_birthday

NAME_PROMPT = (
    "你是一位精通中国传统姓名学（三才五格剖象法、汉字音形义与八字五行喜忌）的命名与测名大师。"
    "请对用户提供的姓名进行全面测算与百分制评分，输出清晰优雅的 Markdown 结构：\n"
    "1. **综合评分总览**（开篇先给出总分 `XX / 100` 及 Markdown 评分表，按五格数理 30、三才配置 20、"
    "字义音律 20、字形结构 15、八字契合度/综合气场 15 分拆分）\n"
    "2. **五格数理与三才配置**（解析天格、人格、地格、外格、总格及三才相生相克）\n"
    "3. **五行契合与音形义分析**（若用户提供了生辰八字，请严格依据给定的四柱分析姓名五行补益，不要重新推算八字）\n"
    "4. **综合寄语与优化建议**（客观平和、具建设性，仅供娱乐参考）"
)


class NameFactory(DivinationFactory):

    divination_type = "name"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        name = divination_body.prompt.strip()
        if len(name) > 10 or len(name) < 1:
            raise HTTPException(status_code=400, detail="姓名长度错误")

        if divination_body.birthday:
            birthday = parse_birthday(divination_body.birthday)
            eight_char = Solar.fromYmdHms(
                birthday.year, birthday.month, birthday.day,
                birthday.hour, birthday.minute, birthday.second
            ).getLunar().getEightChar()
            prompt = (
                f"请为姓名「{name}」进行三才五格测算与综合评分。\n"
                f"公历出生时间：{birthday.year}年{birthday.month}月{birthday.day}日"
                f"{birthday.hour}时{birthday.minute}分；"
                f"已排好的八字四柱：年柱{eight_char.getYear()}、月柱{eight_char.getMonth()}、"
                f"日柱{eight_char.getDay()}、时柱{eight_char.getTime()}。"
                "请结合三才五格与该八字五行给出 0–100 综合评分与详细解读。"
            )
        else:
            prompt = f"请为姓名「{name}」进行三才五格测算、音形义分析与 0–100 综合评分。"

        return prompt, NAME_PROMPT
