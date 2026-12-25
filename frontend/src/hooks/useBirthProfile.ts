import { useCallback, useEffect, useState } from 'react'

export interface BirthProfile {
  /** YYYY-MM-DDTHH:mm */
  datetime: string
  sex: '男' | '女'
  cityId: string
}

export interface SavedBirthProfile extends BirthProfile {
  id: string
  name: string
}

const STORAGE_KEY = 'user_birth_profile'
const PROFILES_STORAGE_KEY = 'user_birth_profiles_v1'
const SYNC_EVENT = 'birth-profile-updated'
const PROFILES_SYNC_EVENT = 'birth-profiles-list-updated'
const MAX_SAVED_PROFILES = 8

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

function persistProfile(next: BirthProfile): boolean {
  if (typeof window === 'undefined') return true
  let persisted = true
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    persisted = false
  }
  // 无论存储是否满额，都同步当前会话内各组件状态，避免档案栏与表单不一致
  window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: next }))
  return persisted
}

function loadSavedProfiles(): SavedBirthProfile[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(PROFILES_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is SavedBirthProfile =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.datetime === 'string'
    )
  } catch {
    return []
  }
}

function persistSavedProfiles(list: SavedBirthProfile[]): boolean {
  if (typeof window === 'undefined') return true
  try {
    window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(list))
    window.dispatchEvent(new CustomEvent(PROFILES_SYNC_EVENT, { detail: list }))
    return true
  } catch {
    return false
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
  const [savedProfiles, setSavedProfiles] = useState<SavedBirthProfile[]>(loadSavedProfiles)

  useEffect(() => {
    const onSync = (e: Event) => {
      const detail = (e as CustomEvent<BirthProfile>).detail
      if (detail) setProfile(detail)
    }
    const onListSync = (e: Event) => {
      const detail = (e as CustomEvent<SavedBirthProfile[]>).detail
      if (Array.isArray(detail)) setSavedProfiles(detail)
    }
    window.addEventListener(SYNC_EVENT, onSync)
    window.addEventListener(PROFILES_SYNC_EVENT, onListSync)
    return () => {
      window.removeEventListener(SYNC_EVENT, onSync)
      window.removeEventListener(PROFILES_SYNC_EVENT, onListSync)
    }
  }, [])

  const saveCurrentAsProfile = useCallback(
    (name: string): boolean => {
      const trimmed = name.trim().slice(0, 16)
      if (!trimmed) return false
      const prev = savedProfiles
      const existingIdx = prev.findIndex((p) => p.name === trimmed)
      const nextItem: SavedBirthProfile = {
        id:
          existingIdx >= 0
            ? prev[existingIdx].id
            : `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: trimmed,
        datetime: profile.datetime,
        sex: profile.sex,
        cityId: profile.cityId,
      }
      const nextList =
        existingIdx >= 0
          ? prev.map((p, i) => (i === existingIdx ? nextItem : p))
          : [nextItem, ...prev].slice(0, MAX_SAVED_PROFILES)
      if (!persistSavedProfiles(nextList)) {
        return false
      }
      setSavedProfiles(nextList)
      return true
    },
    [profile, savedProfiles]
  )

  const applySavedProfile = useCallback(
    (id: string): boolean => {
      const freshList = loadSavedProfiles()
      const target =
        freshList.find((p) => p.id === id) ??
        savedProfiles.find((p) => p.id === id)
      if (!target) return false
      if (freshList.length > 0) {
        setSavedProfiles(freshList)
      }
      const next: BirthProfile = {
        datetime: target.datetime,
        sex: target.sex,
        cityId: target.cityId,
      }
      setProfile(next)
      persistProfile(next)
      return true
    },
    [savedProfiles]
  )

  const deleteSavedProfile = useCallback(
    (id: string): boolean => {
      const next = savedProfiles.filter((p) => p.id !== id)
      if (!persistSavedProfiles(next)) {
        return false
      }
      setSavedProfiles(next)
      return true
    },
    [savedProfiles]
  )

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
    savedProfiles,
    setBirthdayDateTime,
    setBirthdayDate,
    setZiweiTimeIndex,
    setSex,
    setCityId,
    saveCurrentAsProfile,
    applySavedProfile,
    deleteSavedProfile,
  }
}
