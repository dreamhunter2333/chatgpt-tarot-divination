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
  type LucideIcon,
} from 'lucide-react'

export interface DivinationOption {
  key: string
  label: string
  title: string
  description: string
  icon: LucideIcon
}

export const DIVINATION_OPTIONS: DivinationOption[] = [
  {
    key: 'tarot',
    label: '塔罗牌',
    title: '塔罗牌占卜',
    description: '通过塔罗牌探索内心, 洞察未来可能性',
    icon: Sparkles,
  },
  {
    key: 'ziwei',
    label: '紫微斗数',
    title: '紫微斗数',
    description: '排布十二宫星盘，观星曜四化与命局大限',
    icon: Orbit,
  },
  {
    key: 'fate',
    label: '姻缘',
    title: '姻缘占卜',
    description: '测试你与TA的缘分指数, 探寻命中注定',
    icon: Heart,
  },
  {
    key: 'birthday',
    label: '生辰八字',
    title: '生辰八字',
    description: '根据生辰八字, 解读命运轨迹',
    icon: Calendar,
  },
  {
    key: 'new_name',
    label: '起名',
    title: '起名',
    description: '结合五行八字, 起个好名字',
    icon: Baby,
  },
  {
    key: 'name',
    label: '姓名评分',
    title: '姓名五格与评分',
    description: '结合三才五格与生辰八字，给出姓名综合评分与解析',
    icon: User,
  },
  {
    key: 'dream',
    label: '周公解梦',
    title: '周公解梦',
    description: '解读梦境含义, 探索潜意识的秘密',
    icon: Moon,
  },
  {
    key: 'plum_flower',
    label: '梅花易数',
    title: '梅花易数',
    description: '古老的占卜术, 预测吉凶祸福',
    icon: Flower2,
  },
  {
    key: 'shaozi',
    label: '邵子神数',
    title: '邵子神数',
    description: '河洛八字起数，推算前后天命卦与条文密码',
    icon: Hash,
  },
] as const

// 根据 key 获取占卜选项的辅助函数
export function getDivinationOption(key: string): DivinationOption | undefined {
  return DIVINATION_OPTIONS.find((option) => option.key === key)
}
