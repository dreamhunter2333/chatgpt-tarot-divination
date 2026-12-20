from fastapi import HTTPException
from src.models import DivinationBody
from .base import DivinationFactory

RUNES_SYSTEM_PROMPT = (
    "你是一位精通北欧古老弗萨克（Elder Futhark）卢恩符文体系的占卜与神秘学学者。"
    "用户已经亲自抽取了真实的卢恩符文石（含位置、符文符号、古北欧名、中文名、正逆位及原始象征）。"
    "请严格依据用户抽出的符文与正逆位进行解读，切勿篡改符文名称或状态。\n"
    "解读请采用清晰优雅的 Markdown 结构，包含：\n"
    "1. **符文总览与神谕基调**（提炼本次抽取的核心主题与能量流向）\n"
    "2. **逐枚符文解析**（按位置顺序说明每枚符文的古北欧神话意象、正/逆位含义及其与问题的呼应）\n"
    "3. **符文联动与局势演变**（分析符文之间的呼应、阻力与突破口）\n"
    "4. **行动启示**（给出 2～3 条清晰务实的当下建议）\n"
    "要求兼具北欧诗意与现代理性洞察，客观温和，全文控制在 1000～1800 字左右。"
)


class RunesFactory(DivinationFactory):

    divination_type = "runes"

    def build_prompt(self, divination_body: DivinationBody) -> tuple[str, str]:
        if len(divination_body.prompt) > 200:
            raise HTTPException(status_code=400, detail="Prompt too long")
        runes = divination_body.runes
        if not runes or not runes.stones:
            raise HTTPException(status_code=400, detail="缺少卢恩符文数据")
        if len(runes.stones) > 9:
            raise HTTPException(status_code=400, detail="Too many rune stones")

        lines = [
            f"占卜问题：{divination_body.prompt}",
            f"符文阵型：{runes.spread_name}（共 {len(runes.stones)} 枚）",
            "已抽出的真实符文石：",
        ]
        for idx, stone in enumerate(runes.stones, start=1):
            meaning = f" — 核心意象：{stone.meaning}" if stone.meaning else ""
            lines.append(
                f"{idx}. 【{stone.position}】{stone.symbol} {stone.name}（{stone.chinese_name}）· {stone.orientation}{meaning}"
            )
        lines.append("\n请严格依据以上符文与阵型位置进行深度神谕解读。")
        return "\n".join(lines), RUNES_SYSTEM_PROMPT
