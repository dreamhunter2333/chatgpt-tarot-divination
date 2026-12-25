import { useGlobalState, type AppLocale, type ReadingStyle, type ThemePreset } from '@/store'
import type { DivinationCategory, DivinationOption, DivinationScene } from '@/config/constants'

export const LOCALE_OPTIONS: Array<{ key: AppLocale; short: string; label: string }> = [
  { key: 'zh-CN', short: '简', label: '简体中文' },
  { key: 'zh-TW', short: '繁', label: '繁體中文' },
  { key: 'en', short: 'EN', label: 'English' },
]

export interface UiMessages {
  brand: string
  navObservatory: string
  navHistory: string
  navEncyclopedia: string
  navSettings: string
  searchPlaceholder: string
  searchEmpty: string
  login: string
  logout: string
  themeMenuTitle: string
  languageMenuTitle: string
  heroTitle: string
  heroSubtitle: (count: number) => string
  heroCtaTarot: string
  heroCtaZiwei: string
  heroCtaAstrology: string
  almanacPickDate: string
  enterDivination: string
  recentReadings: string
  viewAll: string
  resetFilter: string
  selectDivinationTitle: (count: number) => string
  switchLabel: string
  readingStyleLabel: string
  scrollTitle: string
  streamingBadge: string
  stopReading: string
  followUpBtn: string
  shareBtn: string
  retryBtn: string
  historyBtn: string
  followUpHeading: string
  emptyStateTitle: string
  emptyStateMobileTitle: string
  backLabel: string
}

const MESSAGES: Record<AppLocale, UiMessages> = {
  'zh-CN': {
    brand: '灵枢占卜',
    navObservatory: '观象台',
    navHistory: '占卜典录',
    navEncyclopedia: '占卜典籍',
    navSettings: 'API 设置',
    searchPlaceholder: '快速查找术数…',
    searchEmpty: '未找到匹配的占卜术',
    login: '登录',
    logout: '登出',
    themeMenuTitle: '意境配色皮肤',
    languageMenuTitle: '界面与解读语言',
    heroTitle: '观星问卜，以象启思',
    heroSubtitle: (n) => `融汇东西方 ${n} 门传统与现代占卜术。择一术静心起卦，解卦卷轴将逐段流式展开。`,
    heroCtaTarot: '抽取塔罗牌',
    heroCtaZiwei: '紫微排盘',
    heroCtaAstrology: '本命星盘',
    almanacPickDate: '择吉日',
    enterDivination: '进入占卜',
    recentReadings: '最近解读',
    viewAll: '查看全部',
    resetFilter: '重置筛选',
    selectDivinationTitle: (n) => `选择占卜术（${n} 门）`,
    switchLabel: '切换',
    readingStyleLabel: '解盘风格',
    scrollTitle: '解卦卷轴',
    streamingBadge: '实时推演中',
    stopReading: '停止推演',
    followUpBtn: '追问',
    shareBtn: '分享',
    retryBtn: '重测',
    historyBtn: '历史典录',
    followUpHeading: '继续深挖 · 点击即可进入多轮追问',
    emptyStateTitle: '静心填写左侧信息',
    emptyStateMobileTitle: '尚未起卦',
    backLabel: '返回',
  },
  'zh-TW': {
    brand: '靈樞占卜',
    navObservatory: '觀象台',
    navHistory: '占卜典錄',
    navEncyclopedia: '占卜典籍',
    navSettings: 'API 設定',
    searchPlaceholder: '快速搜尋術數…',
    searchEmpty: '未找到符合的占卜術',
    login: '登入',
    logout: '登出',
    themeMenuTitle: '意境配色主題',
    languageMenuTitle: '介面與解讀語言',
    heroTitle: '觀星問卜，以象啟思',
    heroSubtitle: (n) => `融匯東西方 ${n} 門傳統與現代占卜術。擇一術靜心起卦，解卦卷軸將逐段流式展開。`,
    heroCtaTarot: '抽取塔羅牌',
    heroCtaZiwei: '紫微排盤',
    heroCtaAstrology: '本命星盤',
    almanacPickDate: '擇吉日',
    enterDivination: '進入占卜',
    recentReadings: '最近解讀',
    viewAll: '查看全部',
    resetFilter: '重設篩選',
    selectDivinationTitle: (n) => `選擇占卜術（${n} 門）`,
    switchLabel: '切換',
    readingStyleLabel: '解盤風格',
    scrollTitle: '解卦卷軸',
    streamingBadge: '即時推演中',
    stopReading: '停止推演',
    followUpBtn: '追問',
    shareBtn: '分享',
    retryBtn: '重測',
    historyBtn: '歷史典錄',
    followUpHeading: '繼續深挖 · 點擊即可進入多輪追問',
    emptyStateTitle: '靜心填寫左側資訊',
    emptyStateMobileTitle: '尚未起卦',
    backLabel: '返回',
  },
  en: {
    brand: 'Lingshu Oracle',
    navObservatory: 'Observatory',
    navHistory: 'History',
    navEncyclopedia: 'Encyclopedia',
    navSettings: 'API Settings',
    searchPlaceholder: 'Search divinations…',
    searchEmpty: 'No matching divinations found',
    login: 'Sign in',
    logout: 'Sign out',
    themeMenuTitle: 'Theme Presets',
    languageMenuTitle: 'UI & Reading Language',
    heroTitle: 'Read the Signs, Illuminate the Path',
    heroSubtitle: (n) =>
      `Blending ${n} Eastern & Western divination arts with real-time charting and streaming AI readings.`,
    heroCtaTarot: 'Draw Tarot',
    heroCtaZiwei: 'Ziwei Chart',
    heroCtaAstrology: 'Natal Chart',
    almanacPickDate: 'Auspicious Dates',
    enterDivination: 'Open',
    recentReadings: 'Recent Readings',
    viewAll: 'View all',
    resetFilter: 'Reset filters',
    selectDivinationTitle: (n) => `Choose Divination (${n})`,
    switchLabel: 'Switch',
    readingStyleLabel: 'Reading Style',
    scrollTitle: 'Reading Scroll',
    streamingBadge: 'Streaming',
    stopReading: 'Stop',
    followUpBtn: 'Follow up',
    shareBtn: 'Share',
    retryBtn: 'Retry',
    historyBtn: 'History',
    followUpHeading: 'Go deeper · Tap to start multi-turn follow-up',
    emptyStateTitle: 'Set up your query on the left',
    emptyStateMobileTitle: 'Ready to cast',
    backLabel: 'Back',
  },
}

const CATEGORY_LOCALE: Record<AppLocale, Record<'all' | DivinationCategory, string>> = {
  'zh-CN': {
    all: '全部术数',
    eastern_destiny: '东方命理',
    eastern_oracle: '东方占卦',
    western: '西方神秘学',
    daily: '生活工具',
  },
  'zh-TW': {
    all: '全部術數',
    eastern_destiny: '東方命理',
    eastern_oracle: '東方占卦',
    western: '西方神秘學',
    daily: '生活工具',
  },
  en: {
    all: 'All Arts',
    eastern_destiny: 'Eastern Destiny',
    eastern_oracle: 'Eastern Oracles',
    western: 'Western Esoteric',
    daily: 'Daily Tools',
  },
}

const SCENE_LOCALE: Record<AppLocale, Record<DivinationScene, { label: string; hint: string }>> = {
  'zh-CN': {
    destiny: { label: '看一生命局', hint: '性格天赋 · 大运流年' },
    oracle: { label: '断具体吉凶', hint: '摇卦抽牌 · 趋吉避凶' },
    love: { label: '问感情姻缘', hint: '关系走向 · 缘分契合' },
    daily: { label: '求签与生活', hint: '解梦起名 · 每日指引' },
  },
  'zh-TW': {
    destiny: { label: '看一生命局', hint: '性格天賦 · 大運流年' },
    oracle: { label: '斷具體吉凶', hint: '搖卦抽牌 · 趨吉避凶' },
    love: { label: '問感情姻緣', hint: '關係走向 · 緣分契合' },
    daily: { label: '求籤與生活', hint: '解夢取名 · 每日指引' },
  },
  en: {
    destiny: { label: 'Life Blueprint', hint: 'Traits · Cycles & Destiny' },
    oracle: { label: 'Specific Questions', hint: 'Cast & Draw for Clarity' },
    love: { label: 'Love & Bonds', hint: 'Compatibility & Dynamics' },
    daily: { label: 'Daily Guidance', hint: 'Dreams, Names & Feng Shui' },
  },
}

const THEME_LOCALE: Record<AppLocale, Record<ThemePreset, { label: string; description: string }>> = {
  'zh-CN': {
    paper: { label: '朱砂宣纸', description: '暖宣纸底 · 朱砂印泥' },
    celadon: { label: '青瓷竹简', description: '天青玉白 · 黛绿松烟' },
    starlight: { label: '玄夜星盘', description: '黑曜墨底 · 星辉鎏金' },
    amethyst: { label: '紫微星海', description: '午夜深靛 · 月华紫微' },
  },
  'zh-TW': {
    paper: { label: '硃砂宣紙', description: '暖宣紙底 · 硃砂印泥' },
    celadon: { label: '青瓷竹簡', description: '天青玉白 · 黛綠松煙' },
    starlight: { label: '玄夜星盤', description: '黑曜墨底 · 星輝鎏金' },
    amethyst: { label: '紫微星海', description: '午夜深靛 · 月華紫微' },
  },
  en: {
    paper: { label: 'Cinnabar Paper', description: 'Warm paper · Cinnabar ink' },
    celadon: { label: 'Celadon Scroll', description: 'Jade tint · Pine green' },
    starlight: { label: 'Obsidian Gold', description: 'Obsidian dark · Gilded gold' },
    amethyst: { label: 'Amethyst Sky', description: 'Midnight indigo · Moon violet' },
  },
}

const STYLE_LOCALE: Record<AppLocale, Record<ReadingStyle, { label: string; hint: string }>> = {
  'zh-CN': {
    classic: { label: '典籍雅正', hint: '沉稳古韵 · 专业详批' },
    healing: { label: '温和疗愈', hint: '现代共情 · 心理疏导' },
    direct: { label: '直白犀利', hint: '一针见血 · 行动清单' },
  },
  'zh-TW': {
    classic: { label: '典籍雅正', hint: '沉穩古韻 · 專業詳批' },
    healing: { label: '溫和療癒', hint: '現代共情 · 心理疏導' },
    direct: { label: '直白犀利', hint: '一針見血 · 行動清單' },
  },
  en: {
    classic: { label: 'Classic', hint: 'Scholarly & traditional' },
    healing: { label: 'Healing', hint: 'Warm & empathetic' },
    direct: { label: 'Direct', hint: 'Sharp & actionable' },
  },
}

const DIVINATION_EN: Record<string, { label: string; title: string; badge: string; description: string }> = {
  tarot: { label: 'Tarot', title: 'Tarot Reading', badge: '78 Cards', description: 'True-random 78-card Rider-Waite shuffle, 3D flip deck, manual picking & reversals.' },
  fusion: { label: 'East-West Fusion', title: 'East-West Fusion', badge: '4-System', description: 'Cross-verify BaZi, Western Natal Chart, Numerology & Mayan Kin together.' },
  fengshui: { label: 'Feng Shui', title: 'Bazhai Feng Shui', badge: '9-Sector', description: 'Calculate Life Gua & house facing for a 3×3 auspicious/inauspicious layout grid.' },
  oracle_book: { label: 'Oracle Book', title: 'Book of Answers', badge: 'Daily Page', description: 'Flip an intuitive oracle page for instant reflection or deeper AI synthesis.' },
  ziwei: { label: 'Ziwei', title: 'Ziwei Doushu', badge: '12 Palaces', description: 'Real-time 4×4 12-Palace star chart with Four Transformations & interactive highlights.' },
  astrology: { label: 'Natal Chart', title: 'Western Natal Chart', badge: 'SVG Wheel', description: 'Sun, Moon, Ascendant, 10 planets, houses & major aspects on an interactive SVG wheel.' },
  birthday: { label: 'BaZi', title: 'BaZi Four Pillars', badge: '4 Pillars', description: 'Real-time Year/Month/Day/Hour heavenly stems & earthly branches elemental analysis.' },
  liuyao: { label: 'Liu Yao', title: 'Liu Yao Coin Oracle', badge: '6 Throws', description: 'Three-coin hexagram casting with NaJia stems, Six Relatives & Six Deities.' },
  qimen: { label: 'Qimen Dunjia', title: 'Qimen Dunjia', badge: '9 Palaces', description: 'Exact solar-term 3×3 rotating Qimen chart with 9 Stars, 8 Doors & 8 Deities.' },
  astro_dice: { label: 'Astro Dice', title: 'Astrological Dice', badge: '3-Die Fast', description: 'Roll Planet, Zodiac Sign & House 12-sided dice for crisp 3-second answers.' },
  maya: { label: 'Mayan Kin', title: 'Mayan Tzolkin', badge: 'Kin Cross', description: 'Calculate Kin 1–260, 20 Solar Seals, 13 Galactic Tones & 5-point energy cross.' },
  human_design: { label: 'Human Design', title: 'Human Design Chart', badge: '9 Centers', description: '64-gate Rave Mandala & 88° Design solver with interactive 9-center SVG BodyGraph.' },
  runes: { label: 'Runes', title: 'Norse Runes', badge: '24 Stones', description: 'Draw from 24 Elder Futhark rune stones across Single, Norns & Odin Cross spreads.' },
  xiaoliuren: { label: 'Xiao Liu Ren', title: 'Xiao Liu Ren', badge: '6 Palaces', description: 'Classic 6-palace palm oracle for rapid yes/no and daily situational insight.' },
  guanyin: { label: 'Guanyin Lots', title: 'Guanyin Oracle Lots', badge: '100 Lots', description: '100 traditional poetic temple lots with Moon Blocks confirmation.' },
  numerology: { label: 'Numerology', title: 'Pythagorean Numerology', badge: '9-Grid SVG', description: 'Life Path, Master Numbers (11/22/33), Personal Year & SVG birth-grid lines.' },
  lenormand: { label: 'Lenormand', title: 'Lenormand Cards', badge: '36 Cards', description: '36 symbolic cards in 3-card chain, 5-card cross & 3×3 Grand Tableau spreads.' },
  plum_flower: { label: 'Plum Blossom', title: 'Plum Blossom I Ching', badge: 'By Numbers', description: 'Classical number-based hexagram casting with instant trigram & moving line preview.' },
  shaozi: { label: 'Shaozi', title: 'Shaozi Shenshu', badge: 'HeLuo Code', description: 'HeLuo stem-branch derivation of Pre/Post-Heaven hexagrams & 4-digit octal code.' },
  fate: { label: 'Affinity', title: 'Name Affinity', badge: '2-Person', description: 'Explore emotional resonance and relationship chemistry between two names.' },
  synastry: { label: 'Synastry', title: 'Astrology Synastry', badge: 'Cross-Aspects', description: 'Compare Sun, Moon, Mercury, Venus & Mars cross-chart aspects between two people.' },
  cezi: { label: 'Glyph Oracle', title: 'Chinese Glyph Oracle', badge: '1 Character', description: 'Write one Chinese character for six-method classical glyph deconstruction.' },
  almanac: { label: 'Almanac', title: 'Daily Almanac', badge: '30-Day Scan', description: 'Daily auspicious/taboo activities plus 30-day date scanner for key life events.' },
  dream: { label: 'Dreams', title: 'Dream Interpretation', badge: 'Dream Lore', description: 'Decode dream symbols and subconscious messages with quick dream prompts.' },
  new_name: { label: 'Baby Naming', title: 'Auspicious Naming', badge: 'BaZi Name', description: 'Personalized Chinese name suggestions harmonized with Five Elements & surname.' },
  name: { label: 'Name Score', title: 'Name Five-Grid Score', badge: '5-Dim Score', description: '0–100 five-dimension evaluation combining Five Grids, phonetics & BaZi balance.' },
}

export function getLocalizedDivination(
  option: DivinationOption,
  locale: AppLocale
): { label: string; title: string; badge: string; description: string } {
  if (locale === 'en' && DIVINATION_EN[option.key]) {
    return DIVINATION_EN[option.key]
  }
  return {
    label: option.label,
    title: option.title,
    badge: option.badge,
    description: option.description,
  }
}

export function useI18n() {
  const { locale, setLocale } = useGlobalState()
  return {
    locale,
    setLocale,
    t: MESSAGES[locale],
    categoryLabel: (key: 'all' | DivinationCategory) => CATEGORY_LOCALE[locale][key],
    sceneMeta: (key: DivinationScene) => SCENE_LOCALE[locale][key],
    themeMeta: (key: ThemePreset) => THEME_LOCALE[locale][key],
    styleMeta: (key: ReadingStyle) => STYLE_LOCALE[locale][key],
    divinationMeta: (opt: DivinationOption) => getLocalizedDivination(opt, locale),
  }
}
