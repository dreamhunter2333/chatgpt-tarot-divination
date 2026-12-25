import { lazy } from 'react'

export const routeLoaders = {
  '/': () => import('@/pages/Market'),
  '/about': () => import('@/pages/About'),
  '/settings': () => import('@/pages/Settings'),
  '/login': () => import('@/pages/Login'),
  '/history': () => import('@/pages/History'),
  '/divination/tarot': () => import('@/pages/divination/TarotPage'),
  '/divination/ziwei': () => import('@/pages/divination/ZiweiPage'),
  '/divination/birthday': () => import('@/pages/divination/BirthdayPage'),
  '/divination/new_name': () => import('@/pages/divination/NewNamePage'),
  '/divination/name': () => import('@/pages/divination/NamePage'),
  '/divination/dream': () => import('@/pages/divination/DreamPage'),
  '/divination/plum_flower': () => import('@/pages/divination/PlumFlowerPage'),
  '/divination/fate': () => import('@/pages/divination/FatePage'),
  '/divination/shaozi': () => import('@/pages/divination/ShaoziPage'),
  '/divination/liuyao': () => import('@/pages/divination/LiuyaoPage'),
  '/divination/runes': () => import('@/pages/divination/RunesPage'),
  '/divination/xiaoliuren': () => import('@/pages/divination/XiaoLiuRenPage'),
  '/divination/guanyin': () => import('@/pages/divination/GuanyinPage'),
  '/divination/numerology': () => import('@/pages/divination/NumerologyPage'),
  '/divination/lenormand': () => import('@/pages/divination/LenormandPage'),
  '/divination/astrology': () => import('@/pages/divination/AstrologyPage'),
  '/divination/almanac': () => import('@/pages/divination/AlmanacPage'),
  '/divination/synastry': () => import('@/pages/divination/SynastryPage'),
  '/divination/cezi': () => import('@/pages/divination/CeziPage'),
  '/divination/astro_dice': () => import('@/pages/divination/AstroDicePage'),
  '/divination/maya': () => import('@/pages/divination/MayaPage'),
  '/divination/qimen': () => import('@/pages/divination/QimenPage'),
  '/divination/fusion': () => import('@/pages/divination/FusionPage'),
  '/divination/fengshui': () => import('@/pages/divination/FengshuiPage'),
  '/divination/oracle_book': () => import('@/pages/divination/OracleBookPage'),
  '/divination/human_design': () => import('@/pages/divination/HumanDesignPage'),
} as const

export type PrefetchableRoute = keyof typeof routeLoaders

const prefetched = new Set<string>()

/**
 * 预加载目标路由 chunk（悬停 / 按下 / 打开选择器时触发），减少切换等待感。
 */
export function prefetchRoute(path: string): void {
  const normalized = path.startsWith('/history/') ? '/history' : path
  if (prefetched.has(normalized)) return
  const loader = routeLoaders[normalized as PrefetchableRoute]
  if (!loader) return
  prefetched.add(normalized)
  loader().catch(() => {
    prefetched.delete(normalized)
  })
}

export const LazyPages = {
  MarketPage: lazy(routeLoaders['/']),
  AboutPage: lazy(routeLoaders['/about']),
  SettingsPage: lazy(routeLoaders['/settings']),
  LoginPage: lazy(routeLoaders['/login']),
  HistoryPage: lazy(routeLoaders['/history']),
  TarotPage: lazy(routeLoaders['/divination/tarot']),
  ZiweiPage: lazy(routeLoaders['/divination/ziwei']),
  BirthdayPage: lazy(routeLoaders['/divination/birthday']),
  NewNamePage: lazy(routeLoaders['/divination/new_name']),
  NamePage: lazy(routeLoaders['/divination/name']),
  DreamPage: lazy(routeLoaders['/divination/dream']),
  PlumFlowerPage: lazy(routeLoaders['/divination/plum_flower']),
  FatePage: lazy(routeLoaders['/divination/fate']),
  ShaoziPage: lazy(routeLoaders['/divination/shaozi']),
  LiuyaoPage: lazy(routeLoaders['/divination/liuyao']),
  RunesPage: lazy(routeLoaders['/divination/runes']),
  XiaoLiuRenPage: lazy(routeLoaders['/divination/xiaoliuren']),
  GuanyinPage: lazy(routeLoaders['/divination/guanyin']),
  NumerologyPage: lazy(routeLoaders['/divination/numerology']),
  LenormandPage: lazy(routeLoaders['/divination/lenormand']),
  AstrologyPage: lazy(routeLoaders['/divination/astrology']),
  AlmanacPage: lazy(routeLoaders['/divination/almanac']),
  SynastryPage: lazy(routeLoaders['/divination/synastry']),
  CeziPage: lazy(routeLoaders['/divination/cezi']),
  AstroDicePage: lazy(routeLoaders['/divination/astro_dice']),
  MayaPage: lazy(routeLoaders['/divination/maya']),
  QimenPage: lazy(routeLoaders['/divination/qimen']),
  FusionPage: lazy(routeLoaders['/divination/fusion']),
  FengshuiPage: lazy(routeLoaders['/divination/fengshui']),
  OracleBookPage: lazy(routeLoaders['/divination/oracle_book']),
  HumanDesignPage: lazy(routeLoaders['/divination/human_design']),
}
