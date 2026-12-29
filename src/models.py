from typing import Optional
from pydantic import BaseModel, Field


class PurchaseLink(BaseModel):
    label: str
    url: str


class ApiPreset(BaseModel):
    id: str
    name: str
    api_base: str
    default_model: str = ""
    models: list[str] = Field(default_factory=list)
    purchase_url: str = ""
    purchase_urls: list[PurchaseLink] = Field(default_factory=list)
    api_style: str = "chat"


class SettingsInfo(BaseModel):
    login_type: str
    user_name: str
    rate_limit: str
    user_rate_limit: str
    ad_client: str = ""
    ad_slot: str = ""
    enable_login: bool = False
    enable_rate_limit: bool = False
    default_api_base: str = ""
    default_model: str = ""
    purchase_url: str = ""
    api_presets: list[ApiPreset] = Field(default_factory=list)
    model_list: list[str] = Field(default_factory=list)
    purchase_urls: list[PurchaseLink] = Field(default_factory=list)


class OauthBody(BaseModel):
    login_type: str
    code: Optional[str]


class User(BaseModel):
    login_type: str
    user_name: str
    expire_at: float


class NewName(BaseModel):
    surname: str
    sex: str
    birthday: str
    new_name_prompt: str


class PlumFlower(BaseModel):
    num1: int
    num2: int


class Fate(BaseModel):
    name1: str
    name2: str


class Ziwei(BaseModel):
    birthday: str
    sex: str
    focus: Optional[str] = ""
    chart_summary: Optional[str] = ""


class Shaozi(BaseModel):
    birthday: str
    sex: str
    code_summary: Optional[str] = ""


class TarotCard(BaseModel):
    position: str
    name: str
    english_name: Optional[str] = ""
    orientation: str
    keywords: Optional[str] = ""


class Tarot(BaseModel):
    spread_name: str
    cards: list[TarotCard]


class Liuyao(BaseModel):
    question: Optional[str] = ""
    hexagram_summary: str


class RuneDraw(BaseModel):
    position: str
    symbol: str
    name: str
    chinese_name: str
    orientation: str
    meaning: Optional[str] = ""


class Runes(BaseModel):
    spread_name: str
    stones: list[RuneDraw]


class XiaoLiuRen(BaseModel):
    question: Optional[str] = ""
    method: str
    summary: str


class Guanyin(BaseModel):
    question: Optional[str] = ""
    lot_number: int
    lot_level: str
    lot_title: str
    poem: str
    jiaobei_status: Optional[str] = ""


class Numerology(BaseModel):
    birthday: str
    focus: Optional[str] = ""
    chart_summary: str


class LenormandCard(BaseModel):
    position: str
    number: int
    name: str
    english_name: Optional[str] = ""
    polarity: Optional[str] = ""
    keywords: Optional[str] = ""


class Lenormand(BaseModel):
    spread_name: str
    cards: list[LenormandCard]


class Astrology(BaseModel):
    birthday: str
    location: Optional[str] = ""
    focus: Optional[str] = ""
    chart_summary: str


class Almanac(BaseModel):
    date: str = Field(max_length=32)
    scene: Optional[str] = Field(default="", max_length=60)
    summary: str = Field(max_length=2000)


class Synastry(BaseModel):
    person1_birthday: str = Field(max_length=32)
    person2_birthday: str = Field(max_length=32)
    relation: Optional[str] = Field(default="", max_length=60)
    summary: str = Field(max_length=2500)


class Cezi(BaseModel):
    character: str = Field(max_length=8)
    question: Optional[str] = Field(default="", max_length=200)


class AstroDice(BaseModel):
    question: Optional[str] = Field(default="", max_length=200)
    planet: str = Field(max_length=32)
    sign: str = Field(max_length=32)
    house: str = Field(max_length=32)
    summary: str = Field(max_length=1200)


class Maya(BaseModel):
    birthday: str = Field(max_length=32)
    focus: Optional[str] = Field(default="", max_length=200)
    summary: str = Field(max_length=2000)


class Qimen(BaseModel):
    question: Optional[str] = Field(default="", max_length=200)
    summary: str = Field(max_length=3000)


class Fusion(BaseModel):
    birthday: str = Field(max_length=32)
    focus: Optional[str] = Field(default="", max_length=200)
    summary: str = Field(max_length=2500)


class Fengshui(BaseModel):
    question: Optional[str] = Field(default="", max_length=200)
    summary: str = Field(max_length=2500)


class OracleBook(BaseModel):
    question: Optional[str] = Field(default="", max_length=200)
    summary: str = Field(max_length=1000)


class HumanDesign(BaseModel):
    birthday: str = Field(max_length=32)
    focus: Optional[str] = Field(default="", max_length=200)
    summary: str = Field(max_length=2500)


class ChatMessage(BaseModel):
    role: str
    content: str


class DivinationBody(BaseModel):
    prompt: str
    prompt_type: str
    birthday: Optional[str] = None
    new_name: Optional[NewName] = None
    plum_flower: Optional[PlumFlower] = None
    fate: Optional[Fate] = None
    ziwei: Optional[Ziwei] = None
    shaozi: Optional[Shaozi] = None
    tarot: Optional[Tarot] = None
    liuyao: Optional[Liuyao] = None
    runes: Optional[Runes] = None
    xiaoliuren: Optional[XiaoLiuRen] = None
    guanyin: Optional[Guanyin] = None
    numerology: Optional[Numerology] = None
    lenormand: Optional[Lenormand] = None
    astrology: Optional[Astrology] = None
    almanac: Optional[Almanac] = None
    synastry: Optional[Synastry] = None
    cezi: Optional[Cezi] = None
    astro_dice: Optional[AstroDice] = None
    maya: Optional[Maya] = None
    qimen: Optional[Qimen] = None
    fusion: Optional[Fusion] = None
    fengshui: Optional[Fengshui] = None
    oracle_book: Optional[OracleBook] = None
    human_design: Optional[HumanDesign] = None
    reading_style: Optional[str] = Field(default=None, max_length=24)
    locale: Optional[str] = Field(default=None, max_length=16)
    history: Optional[list[ChatMessage]] = Field(default=None, exclude=True)


class BirthdayBody(BaseModel):
    birthday: str = Field(json_schema_extra={"example": "2000-08-17 00:00:00"})


class CommonResponse(BaseModel):
    content: str
    request_id: str
