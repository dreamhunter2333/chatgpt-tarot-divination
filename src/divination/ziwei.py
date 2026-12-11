from lunar_python import Solar

from src.models import DivinationBody
from .base import DivinationFactory, parse_birthday

ZIWEI_SYSTEM_PROMPT = (
    "你是一位精通中国传统紫微斗数（三合派与飞星四化兼修）的命理大师。"
    "用户会提供已经精准排好的紫微斗数十二宫星盘信息（含命宫、身宫、五行局、命主身主、各宫主星与亮度、辅星、四化及大限）。"
    "请严格依据给定的星盘数据进行深度解读，切勿自行重新排盘或篡改星曜位置。"
    "解读请采用清晰优雅的 Markdown 结构，涵盖：\n"
    "1. **命局总览与格局判断**（命宫、身宫、五行局与三方四正核心气象）\n"
    "2. **星曜与四化解析**（重点分析禄、权、科、忌落宫及其联动影响）\n"
    "3. **核心维度详批**（事业官禄、财运财帛、感情夫妻、健康与人际）\n"
    "4. **大限节奏与务实建议**（重点提炼当前及未来关键大限走势，给出可落地的趋吉避凶与心性修养建议）\n"
    "要求条理清晰、精炼有重点（全文控制在 1500～2500 字左右），语气沉稳温和、客观启发，避免宿命论恐吓。"
)


class ZiweiFactory(DivinationFactory):

    divination_type = "ziwei"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        ziwei = divination_body.ziwei
        if ziwei and ziwei.chart_summary:
            focus_line = f"\n用户重点关注的问题/方向：{ziwei.focus}" if ziwei.focus else ""
            prompt = (
                f"以下是已经精准排好的紫微斗数命盘，请直接基于此星盘进行深度解读：\n\n"
                f"{ziwei.chart_summary}"
                f"{focus_line}"
            )
            return prompt, ZIWEI_SYSTEM_PROMPT

        # 兜底：若调用方未提供排好的星盘，则由后端计算公历与四柱信息
        birthday_str = (ziwei.birthday if ziwei else None) or divination_body.birthday or divination_body.prompt
        birthday = parse_birthday(birthday_str)
        eight_char = Solar.fromYmdHms(
            birthday.year, birthday.month, birthday.day,
            birthday.hour, birthday.minute, birthday.second
        ).getLunar().getEightChar()
        sex = ziwei.sex if ziwei else "未知"
        focus = ziwei.focus if ziwei and ziwei.focus else "综合命盘解析"
        prompt = (
            f"性别：{sex}；公历出生时间：{birthday.year}年{birthday.month}月{birthday.day}日"
            f"{birthday.hour}时{birthday.minute}分；"
            f"四柱：{eight_char.getYear()} {eight_char.getMonth()} {eight_char.getDay()} {eight_char.getTime()}。\n"
            f"请按紫微斗数命理思路，围绕「{focus}」给出结构化解读与建议。"
        )
        return prompt, ZIWEI_SYSTEM_PROMPT
