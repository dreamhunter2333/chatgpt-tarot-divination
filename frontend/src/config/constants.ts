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
  Dices,
  SunMedium,
  Grid2x2,
  Layers,
  Home,
  BookOpenCheck,
  Fingerprint,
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
    key: 'fusion',
    label: '双盘合参',
    title: '东西方双盘合参',
    description: '联合四柱八字、西方星盘、生命灵数与玛雅历四维排盘，由 AI 交叉印证',
    category: 'eastern_destiny',
    badge: '四维合参',
    scenes: ['destiny', 'love'],
    icon: Layers,
  },
  {
    key: 'fengshui',
    label: '八宅风水',
    title: '八宅风水罗盘',
    description: '推算本命卦与房屋/工位坐向，生成 3×3 九宫财位、文昌位与吉凶布局图',
    category: 'daily',
    badge: '九宫方位',
    scenes: ['daily', 'destiny'],
    icon: Home,
  },
  {
    key: 'oracle_book',
    label: '答案之书',
    title: '答案之书神谕',
    description: '默念困惑轻触翻开一页灵感神谕，可静观原句或一键请 AI 深度延展',
    category: 'daily',
    badge: '每日神谕',
    scenes: ['daily', 'oracle'],
    icon: BookOpenCheck,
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
    key: 'qimen',
    label: '奇门遁甲',
    title: '奇门遁甲排盘',
    description: '时家转盘拆补起局，实时排布九宫八神九星八门与三奇六仪运筹断事',
    category: 'eastern_oracle',
    badge: '九宫转盘',
    scenes: ['oracle', 'destiny'],
    icon: Grid2x2,
  },
  {
    key: 'astro_dice',
    label: '占星骰子',
    title: '占星骰子速断',
    description: '真随机投掷行星、星座与宫位三枚十二面星骰，三秒直断日常困惑',
    category: 'western',
    badge: '三骰速断',
    scenes: ['oracle', 'love', 'daily'],
    icon: Dices,
  },
  {
    key: 'maya',
    label: '玛雅历',
    title: '玛雅卓尔金历',
    description: '排算 Kin 编号、20 太阳图腾、13 银河调性与能量十字盘洞察天赋使命',
    category: 'western',
    badge: 'Kin 图腾',
    scenes: ['destiny', 'daily'],
    icon: SunMedium,
  },
  {
    key: 'human_design',
    label: '人类图',
    title: '人类图能量排盘',
    description: '融合星历与易经 64 卦绘制 SVG 九大能量中心图，解读类型策略与内在权威',
    category: 'western',
    badge: '九中心 SVG',
    scenes: ['destiny'],
    icon: Fingerprint,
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

export interface CategoryTone {
  iconBg: string
  badge: string
  dot: string
  borderHover: string
}

export const CATEGORY_TONES: Record<DivinationCategory, CategoryTone> = {
  eastern_destiny: {
    iconBg:
      'bg-rose-500/10 text-rose-700 dark:text-amber-300 border-rose-500/20 dark:border-amber-400/25',
    badge:
      'border-rose-500/25 bg-rose-500/8 text-rose-800 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-200',
    dot: 'bg-rose-600 dark:bg-amber-400',
    borderHover: 'hover:border-rose-500/45 dark:hover:border-amber-400/45',
  },
  eastern_oracle: {
    iconBg:
      'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20 dark:border-emerald-400/25',
    badge:
      'border-emerald-500/25 bg-emerald-500/8 text-emerald-800 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-200',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
    borderHover: 'hover:border-emerald-500/45 dark:hover:border-emerald-400/45',
  },
  western: {
    iconBg:
      'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/20 dark:border-violet-400/25',
    badge:
      'border-violet-500/25 bg-violet-500/8 text-violet-800 dark:border-violet-400/25 dark:bg-violet-400/10 dark:text-violet-200',
    dot: 'bg-violet-600 dark:bg-violet-400',
    borderHover: 'hover:border-violet-500/45 dark:hover:border-violet-400/45',
  },
  daily: {
    iconBg:
      'bg-amber-500/10 text-amber-700 dark:text-sky-300 border-amber-500/20 dark:border-sky-400/25',
    badge:
      'border-amber-500/25 bg-amber-500/8 text-amber-800 dark:border-sky-400/25 dark:bg-sky-400/10 dark:text-sky-200',
    dot: 'bg-amber-600 dark:bg-sky-400',
    borderHover: 'hover:border-amber-500/45 dark:hover:border-sky-400/45',
  },
}

export const THEME_PRESETS = [
  {
    key: 'paper' as const,
    label: '朱砂宣纸',
    mode: 'light' as const,
    metaColor: '#faf7f2',
    swatchBg: '#f6f0e4',
    swatchAccent: '#9e2a2b',
    description: '暖宣纸底 · 朱砂印泥',
  },
  {
    key: 'celadon' as const,
    label: '青瓷竹简',
    mode: 'light' as const,
    metaColor: '#f2f7f5',
    swatchBg: '#edf5f2',
    swatchAccent: '#256c63',
    description: '天青玉白 · 黛绿松烟',
  },
  {
    key: 'starlight' as const,
    label: '玄夜星盘',
    mode: 'dark' as const,
    metaColor: '#110f0d',
    swatchBg: '#161310',
    swatchAccent: '#dca44a',
    description: '黑曜墨底 · 星辉鎏金',
  },
  {
    key: 'amethyst' as const,
    label: '紫微星海',
    mode: 'dark' as const,
    metaColor: '#0f0d19',
    swatchBg: '#141125',
    swatchAccent: '#a78bfa',
    description: '午夜深靛 · 月华紫微',
  },
] as const

export const READING_STYLES = [
  {
    key: 'classic' as const,
    label: '典籍雅正',
    hint: '沉稳古韵 · 专业详批',
  },
  {
    key: 'healing' as const,
    label: '温和疗愈',
    hint: '现代共情 · 心理疏导',
  },
  {
    key: 'direct' as const,
    label: '直白犀利',
    hint: '一针见血 · 行动清单',
  },
] as const

export const QUICK_FOLLOWUPS_BY_CATEGORY: Record<DivinationCategory, string[]> = {
  eastern_destiny: [
    '请结合当前流年，给未来半年的事业与财运建议',
    '我最需要规避哪些性格盲区或风险节点？',
    '用三条最具体的可执行建议总结本次命盘',
  ],
  eastern_oracle: [
    '这件事未来 1-3 个月的关键转折点是什么？',
    '如果我主动出击 vs 暂且观望，哪种更有利？',
    '请用一句话点明当下最核心的破局动作',
  ],
  western: [
    '帮我拆解一下这里面隐藏的潜意识或情绪课题',
    '接下来 30 天内我最适合采取哪三步行动？',
    '如果从另一个角度看这件事，有什么容易忽略的机会？',
  ],
  daily: [
    '有没有更具体、今天就能立刻落地的小建议？',
    '这件事里最需要注意规避的雷区是什么？',
    '请帮我提炼一份简短易记的核心要点',
  ],
}

// 根据 key 获取占卜选项的辅助函数
export function getDivinationOption(key: string): DivinationOption | undefined {
  return DIVINATION_OPTIONS.find((option) => option.key === key)
}
