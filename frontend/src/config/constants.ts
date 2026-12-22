import {
  Sparkles,
  Heart,
  Calendar,
  Baby,
  User,
  Moon,
  Flower2,
  Orbit,
  Hash,
  Coins,
  Gem,
  Compass,
  ScrollText,
  Grid3x3,
  LayoutGrid,
  Sun,
  CalendarCheck,
  HeartHandshake,
  PenTool,
  type LucideIcon,
} from 'lucide-react'

export type DivinationCategory =
  | 'eastern_destiny'
  | 'eastern_oracle'
  | 'western'
  | 'daily'

export type DivinationScene = 'destiny' | 'oracle' | 'love' | 'daily'

export interface DivinationCategoryMeta {
  key: 'all' | DivinationCategory
  label: string
}

export const DIVINATION_CATEGORIES: DivinationCategoryMeta[] = [
  { key: 'all', label: '全部术数' },
  { key: 'eastern_destiny', label: '东方命理' },
  { key: 'eastern_oracle', label: '东方占卦' },
  { key: 'western', label: '西方神秘学' },
  { key: 'daily', label: '生活工具' },
]

export const DIVINATION_SCENES: Array<{
  key: DivinationScene
  label: string
  hint: string
}> = [
  { key: 'destiny', label: '看一生命局', hint: '性格天赋 · 大运流年' },
  { key: 'oracle', label: '断具体吉凶', hint: '摇卦抽牌 · 趋吉避凶' },
  { key: 'love', label: '问感情姻缘', hint: '关系走向 · 缘分契合' },
  { key: 'daily', label: '求签与生活', hint: '解梦起名 · 每日指引' },
]

export interface DivinationOption {
  key: string
  label: string
  title: string
  description: string
  category: DivinationCategory
  badge: string
  scenes: DivinationScene[]
  icon: LucideIcon
}

export const DIVINATION_OPTIONS: DivinationOption[] = [
  {
    key: 'tarot',
    label: '塔罗牌',
    title: '塔罗牌占卜',
    description: '78 张伟特塔罗真随机洗牌抽牌，支持 4 种经典牌阵与正逆位解读',
    category: 'western',
    badge: '78 张真抽',
    scenes: ['oracle', 'love'],
    icon: Sparkles,
  },
  {
    key: 'ziwei',
    label: '紫微斗数',
    title: '紫微斗数',
    description: '实时排布传统 4×4 十二宫星盘，观星曜四化与命局大限',
    category: 'eastern_destiny',
    badge: '十二宫星盘',
    scenes: ['destiny'],
    icon: Orbit,
  },
  {
    key: 'astrology',
    label: '本命星盘',
    title: '西方本命星盘',
    description: '计算太阳、月亮、上升与十大行星宫位相位，交互式 SVG 圆形星盘',
    category: 'western',
    badge: 'SVG 星盘',
    scenes: ['destiny', 'love'],
    icon: Sun,
  },
  {
    key: 'birthday',
    label: '生辰八字',
    title: '生辰八字',
    description: '实时排布四柱干支、农历与生肖，深度解读五行喜忌与运势',
    category: 'eastern_destiny',
    badge: '四柱排盘',
    scenes: ['destiny'],
    icon: Calendar,
  },
  {
    key: 'liuyao',
    label: '六爻金钱卦',
    title: '六爻金钱卦',
    description: '模拟三枚铜钱六次摇卦，自动装纳甲、世应、六亲与六神断吉凶',
    category: 'eastern_oracle',
    badge: '摇钱装卦',
    scenes: ['oracle'],
    icon: Coins,
  },
  {
    key: 'runes',
    label: '卢恩符文',
    title: '北欧卢恩符文',
    description: '抽取 24 枚古弗萨克符文石，聆听北欧神话神谕与当下指引',
    category: 'western',
    badge: '24 符文石',
    scenes: ['oracle'],
    icon: Gem,
  },
  {
    key: 'xiaoliuren',
    label: '小六壬',
    title: '小六壬速断',
    description: '掌上六宫掐指一算，支持时辰或报数起课，直白快断日常吉凶',
    category: 'eastern_oracle',
    badge: '掌上六宫',
    scenes: ['oracle', 'daily'],
    icon: Compass,
  },
  {
    key: 'guanyin',
    label: '观音灵签',
    title: '观音灵签求签',
    description: '诚心摇取传统一百支观音灵签，支持掷筊确认与典故详批解签',
    category: 'eastern_oracle',
    badge: '100 签+掷筊',
    scenes: ['oracle', 'daily'],
    icon: ScrollText,
  },
  {
    key: 'numerology',
    label: '生命灵数',
    title: '毕达哥拉斯生命灵数',
    description: '推算主命数、大师数与流年数，绘制 SVG 九宫连线图洞察天赋',
    category: 'western',
    badge: '九宫连线',
    scenes: ['destiny'],
    icon: Grid3x3,
  },
  {
    key: 'lenormand',
    label: '雷诺曼卡',
    title: '雷诺曼卡占卜',
    description: '36 张经典符号牌真随机洗牌连读，支持三张直断与 3×3 九宫全景',
    category: 'western',
    badge: '36 张连读',
    scenes: ['oracle', 'love'],
    icon: LayoutGrid,
  },
  {
    key: 'plum_flower',
    label: '梅花易数',
    title: '梅花易数',
    description: '古老的象数占卜术，以数起卦实时预览上下卦与动爻',
    category: 'eastern_oracle',
    badge: '以数起卦',
    scenes: ['oracle'],
    icon: Flower2,
  },
  {
    key: 'shaozi',
    label: '邵子神数',
    title: '邵子神数',
    description: '河洛八字起数，推算前后天命卦、元堂动爻与八进制卦数密码',
    category: 'eastern_destiny',
    badge: '河洛起数',
    scenes: ['destiny'],
    icon: Hash,
  },
  {
    key: 'fate',
    label: '姻缘',
    title: '姻缘占卜',
    description: '测试你与 TA 的缘分指数与相处契合度，探寻命中注定',
    category: 'daily',
    badge: '双人测算',
    scenes: ['love'],
    icon: Heart,
  },
  {
    key: 'synastry',
    label: '星座合盘',
    title: '双人星座合盘',
    description: '对比双方太阳、月亮、金星与火星跨盘相位，剖析亲密关系化学反应',
    category: 'western',
    badge: '跨盘相位',
    scenes: ['love'],
    icon: HeartHandshake,
  },
  {
    key: 'cezi',
    label: '测字占卜',
    title: '传统测字占卜',
    description: '随心写下一字，依拆字离合、象形五行与谐音六法妙断吉凶',
    category: 'eastern_oracle',
    badge: '一字观象',
    scenes: ['oracle', 'daily'],
    icon: PenTool,
  },
  {
    key: 'almanac',
    label: '黄历择吉',
    title: '每日黄历择吉',
    description: '查询每日宜忌、冲煞与彭祖百忌，按场景一键筛选未来 30 天吉日',
    category: 'daily',
    badge: '30天择日',
    scenes: ['daily'],
    icon: CalendarCheck,
  },
  {
    key: 'dream',
    label: '周公解梦',
    title: '周公解梦',
    description: '解析梦境意象与潜意识启示，内置常见梦境灵感快填',
    category: 'daily',
    badge: '梦境解析',
    scenes: ['daily'],
    icon: Moon,
  },
  {
    key: 'new_name',
    label: '起名',
    title: '起名取名',
    description: '结合五行八字、姓氏与偏好，推荐音形义俱佳的吉祥名字',
    category: 'daily',
    badge: '八字起名',
    scenes: ['daily'],
    icon: Baby,
  },
  {
    key: 'name',
    label: '姓名评分',
    title: '姓名五格与评分',
    description: '结合三才五格与生辰八字，输出 0–100 五维加权评分与建议',
    category: 'daily',
    badge: '五维评分',
    scenes: ['daily'],
    icon: User,
  },
] as const

export const CATEGORY_LABELS: Record<DivinationCategory, string> = {
  eastern_destiny: '东方命理',
  eastern_oracle: '东方占卦',
  western: '西方神秘学',
  daily: '生活工具',
}

// 根据 key 获取占卜选项的辅助函数
export function getDivinationOption(key: string): DivinationOption | undefined {
  return DIVINATION_OPTIONS.find((option) => option.key === key)
}
