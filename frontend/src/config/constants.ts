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
  type LucideIcon,
} from 'lucide-react'

export type DivinationCategory =
  | 'eastern_destiny'
  | 'eastern_oracle'
  | 'western'
  | 'daily'

export interface DivinationCategoryMeta {
  key: 'all' | DivinationCategory
  label: string
}

export const DIVINATION_CATEGORIES: DivinationCategoryMeta[] = [
  { key: 'all', label: '全部' },
  { key: 'eastern_destiny', label: '东方命理' },
  { key: 'eastern_oracle', label: '东方占卦' },
  { key: 'western', label: '西方神秘学' },
  { key: 'daily', label: '生活工具' },
]

export interface DivinationOption {
  key: string
  label: string
  title: string
  description: string
  category: DivinationCategory
  icon: LucideIcon
}

export const DIVINATION_OPTIONS: DivinationOption[] = [
  {
    key: 'tarot',
    label: '塔罗牌',
    title: '塔罗牌占卜',
    description: '78 张伟特塔罗真随机洗牌抽牌，支持多牌阵与正逆位深度解读',
    category: 'western',
    icon: Sparkles,
  },
  {
    key: 'ziwei',
    label: '紫微斗数',
    title: '紫微斗数',
    description: '排布十二宫星盘，观星曜四化与命局大限',
    category: 'eastern_destiny',
    icon: Orbit,
  },
  {
    key: 'astrology',
    label: '本命星盘',
    title: '西方本命星盘',
    description: '实时计算太阳、月亮、上升与十大行星宫位相位，绘制交互式 SVG 圆形星盘',
    category: 'western',
    icon: Sun,
  },
  {
    key: 'birthday',
    label: '生辰八字',
    title: '生辰八字',
    description: '根据生辰八字，解读命运轨迹',
    category: 'eastern_destiny',
    icon: Calendar,
  },
  {
    key: 'liuyao',
    label: '六爻金钱卦',
    title: '六爻金钱卦',
    description: '模拟三枚铜钱六次摇卦，自动装纳甲、世应、六亲与六神断吉凶',
    category: 'eastern_oracle',
    icon: Coins,
  },
  {
    key: 'runes',
    label: '卢恩符文',
    title: '北欧卢恩符文',
    description: '抽取 24 枚古弗萨克符文石，聆听北欧神话神谕与当下指引',
    category: 'western',
    icon: Gem,
  },
  {
    key: 'xiaoliuren',
    label: '小六壬',
    title: '小六壬速断',
    description: '掌上六宫掐指一算，支持时辰或报数起课，直白快断日常吉凶',
    category: 'eastern_oracle',
    icon: Compass,
  },
  {
    key: 'guanyin',
    label: '观音灵签',
    title: '观音灵签求签',
    description: '诚心摇取传统一百支观音灵签，支持掷筊确认与典故详批解签',
    category: 'eastern_oracle',
    icon: ScrollText,
  },
  {
    key: 'numerology',
    label: '生命灵数',
    title: '毕达哥拉斯生命灵数',
    description: '推算主命数、大师数与流年数，绘制 SVG 九宫连线图洞察天赋课题',
    category: 'western',
    icon: Grid3x3,
  },
  {
    key: 'lenormand',
    label: '雷诺曼卡',
    title: '雷诺曼卡占卜',
    description: '36 张经典符号牌真随机洗牌连读，支持三张直断、五张十字与九宫格全景',
    category: 'western',
    icon: LayoutGrid,
  },
  {
    key: 'plum_flower',
    label: '梅花易数',
    title: '梅花易数',
    description: '古老的象数占卜术，以数起卦预测吉凶祸福',
    category: 'eastern_oracle',
    icon: Flower2,
  },
  {
    key: 'shaozi',
    label: '邵子神数',
    title: '邵子神数',
    description: '河洛八字起数，推算前后天命卦与条文密码',
    category: 'eastern_destiny',
    icon: Hash,
  },
  {
    key: 'fate',
    label: '姻缘',
    title: '姻缘占卜',
    description: '测试你与 TA 的缘分指数，探寻命中注定',
    category: 'daily',
    icon: Heart,
  },
  {
    key: 'dream',
    label: '周公解梦',
    title: '周公解梦',
    description: '解读梦境含义，探索潜意识的秘密',
    category: 'daily',
    icon: Moon,
  },
  {
    key: 'new_name',
    label: '起名',
    title: '起名',
    description: '结合五行八字，起个好名字',
    category: 'daily',
    icon: Baby,
  },
  {
    key: 'name',
    label: '姓名评分',
    title: '姓名五格与评分',
    description: '结合三才五格与生辰八字，给出姓名综合评分与解析',
    category: 'daily',
    icon: User,
  },
] as const

// 根据 key 获取占卜选项的辅助函数
export function getDivinationOption(key: string): DivinationOption | undefined {
  return DIVINATION_OPTIONS.find((option) => option.key === key)
}
