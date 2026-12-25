/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string
  readonly VITE_IS_TAURI?: string
}

interface Window {
  adsbygoogle?: unknown[]
  __API_BASE__?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module 'virtual:pwa-register' {
  export interface RegisterSWOptions {
    immediate?: boolean
    onNeedRefresh?: () => void
    onOfflineReady?: () => void
    onRegistered?: (registration: ServiceWorkerRegistration | undefined) => void
    onRegisterError?: (error: unknown) => void
  }

  export function registerSW(options?: RegisterSWOptions): (reloadPage?: boolean) => Promise<void>
}

declare module 'lunar-javascript' {
  export class Solar {
    static fromYmdHms(
      year: number,
      month: number,
      day: number,
      hour: number,
      minute: number,
      second: number
    ): Solar
    getLunar(): Lunar
  }

  export class EightChar {
    getYear(): string
    getMonth(): string
    getDay(): string
    getTime(): string
  }

  export class JieQi {
    getName(): string
  }

  export class Lunar {
    toFullString(): string
    getEightChar(): EightChar
    getPrevJieQi(wholeDay?: boolean): JieQi
    getYearShengXiao(): string
    getYearInGanZhi(): string
    getMonth(): number
    getDay(): number
    getMonthInChinese(): string
    getDayInChinese(): string
    getDayYi(): string[]
    getDayJi(): string[]
    getDayChongDesc(): string
    getDaySha(): string
    getPengZuGan(): string
    getPengZuZhi(): string
  }
}
