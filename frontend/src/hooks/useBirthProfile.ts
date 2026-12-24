import { useCallback, useEffect, useState } from 'react'

export interface BirthProfile {
  /** YYYY-MM-DDTHH:mm */
  datetime: string
  sex: '男' | '女'
  cityId: string
}

const STORAGE_KEY = 'user_birth_profile'
const SYNC_EVENT = 'birth-profile-updated'

const DEFAULT_PROFILE: BirthProfile = {
  datetime: '1996-08-17T14:30',
  sex: '男',
  cityId: 'beijing',
}

function readLegacyString(key: string): string | null {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return typeof parsed === 'string' && parsed.trim() ? parsed.trim() : null
  } catch {
    return null
  }
}

function readLegacyNumber(key: string): number | null {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return typeof parsed === 'number' && Number.isFinite(parsed) ? parsed : null
  } catch {
    return null
  }
}

function loadInitialProfile(): BirthProfile {
  if (typeof window === 'undefined') return DEFAULT_PROFILE
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<BirthProfile>
      if (parsed && typeof parsed.datetime === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(parsed.datetime)) {
        return {
          datetime: parsed.datetime.slice(0, 16),
          sex: parsed.sex === '女' ? '女' : '男',
          cityId: typeof parsed.cityId === 'string' && parsed.cityId ? parsed.cityId : 'beijing',
        }
      }
    }
  } catch {
    // ignore storage errors
  }

  // 兼容迁移老用户的单页生日/时辰/性别/城市缓存
  const legacyDateTime =
    readLegacyString('astrology_birthday') ||
    readLegacyString('synastry_b1') ||
    readLegacyString('birthday') ||
    readLegacyString('shaozi_birthday')
  const legacyZiweiDate = readLegacyString('ziwei_date')
  const legacyZiweiTimeIdx = readLegacyNumber('ziwei_time_index')
  const legacyDate = legacyZiweiDate || readLegacyString('numerology_birthday')
  const legacySex = readLegacyString('ziwei_sex') || readLegacyString('shaozi_sex')
  const legacyCity =
    readLegacyString('astrology_city_id') || readLegacyString('synastry_c1')

  const ziweiHour =
    legacyZiweiDate && legacyZiweiTimeIdx !== null
      ? `${String(ziweiTimeIndexToHour(legacyZiweiTimeIdx)).padStart(2, '0')}:00`
      : '14:30'

  const datetime =
    legacyDateTime && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(legacyDateTime)
      ? legacyDateTime.slice(0, 16)
      : legacyDate && /^\d{4}-\d{2}-\d{2}$/.test(legacyDate)
        ? `${legacyDate}T${ziweiHour}`
        : DEFAULT_PROFILE.datetime

  return {
    datetime,
    sex: legacySex === '女' ? '女' : '男',
    cityId: legacyCity || DEFAULT_PROFILE.cityId,
  }
}

function persistProfile(next: BirthProfile): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: next }))
  } catch {
    // ignore quota errors
  }
}

export function hourToZiweiTimeIndex(hour: number): number {
  if (hour === 0) return 0
  if (hour === 23) return 12
  return Math.floor((hour + 1) / 2)
}

export function ziweiTimeIndexToHour(index: number): number {
  if (index <= 0) return 0
  if (index >= 12) return 23
  return index * 2
}

/**
 * 跨 6 门生辰命理页共享的本人出生档案（公历日期时间、性别、出生城市）。
 * 在任意排盘页修改后，其余排盘页自动带入，避免重复选择出生日期。
 */
export function useBirthProfile() {
  const [profile, setProfile] = useState<BirthProfile>(loadInitialProfile)

  useEffect(() => {
    const onSync = (e: Event) => {
      const detail = (e as CustomEvent<BirthProfile>).detail
      if (detail) setProfile(detail)
    }
    window.addEventListener(SYNC_EVENT, onSync)
    return () => window.removeEventListener(SYNC_EVENT, onSync)
  }, [])

  const updateProfile = useCallback((patch: Partial<BirthProfile>) => {
    setProfile((prev) => {
      const next: BirthProfile = { ...prev, ...patch }
      persistProfile(next)
      return next
    })
  }, [])

  const setBirthdayDateTime = useCallback(
    (datetime: string) => {
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(datetime)) return
      updateProfile({ datetime: datetime.slice(0, 16) })
    },
    [updateProfile]
  )

  const setBirthdayDate = useCallback(
    (datePart: string) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) return
      setProfile((prev) => {
        const timePart = prev.datetime.slice(11, 16) || '14:30'
        const next: BirthProfile = { ...prev, datetime: `${datePart}T${timePart}` }
        persistProfile(next)
        return next
      })
    },
    []
  )

  const setZiweiTimeIndex = useCallback((timeIndex: number) => {
    const hour = String(ziweiTimeIndexToHour(timeIndex)).padStart(2, '0')
    setProfile((prev) => {
      const datePart = prev.datetime.slice(0, 10) || '1996-08-17'
      const next: BirthProfile = { ...prev, datetime: `${datePart}T${hour}:00` }
      persistProfile(next)
      return next
    })
  }, [])

  const setSex = useCallback(
    (sex: '男' | '女') => updateProfile({ sex }),
    [updateProfile]
  )

  const setCityId = useCallback(
    (cityId: string) => updateProfile({ cityId }),
    [updateProfile]
  )

  const birthDate = profile.datetime.slice(0, 10)
  const hour = Number(profile.datetime.slice(11, 13)) || 0
  const ziweiTimeIndex = hourToZiweiTimeIndex(hour)

  return {
    birthdayDateTime: profile.datetime,
    birthDate,
    ziweiTimeIndex,
    sex: profile.sex,
    cityId: profile.cityId,
    setBirthdayDateTime,
    setBirthdayDate,
    setZiweiTimeIndex,
    setSex,
    setCityId,
  }
}
