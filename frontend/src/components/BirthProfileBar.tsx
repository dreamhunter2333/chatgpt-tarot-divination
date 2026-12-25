import { useState } from 'react'
import { useBirthProfile } from '@/hooks/useBirthProfile'
import { BookmarkPlus, Check, UserCheck, X } from 'lucide-react'
import { toast } from 'sonner'

export function BirthProfileBar() {
  const {
    birthdayDateTime,
    sex,
    cityId,
    savedProfiles,
    saveCurrentAsProfile,
    applySavedProfile,
    deleteSavedProfile,
  } = useBirthProfile()

  const [adding, setAdding] = useState(false)
  const [nameInput, setNameInput] = useState('')

  const handleSave = () => {
    const clean = nameInput.trim()
    if (!clean) return
    if (saveCurrentAsProfile(clean)) {
      toast.success(`已保存生辰档案「${clean}」`)
      setNameInput('')
      setAdding(false)
    } else {
      toast.error('保存失败：浏览器本地存储空间不足')
    }
  }

  return (
    <div className="rounded-xl border border-border/70 bg-muted/20 px-3 py-2 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
          <UserCheck className="h-3.5 w-3.5 text-primary" />
          生辰档案本
        </span>
        {!adding ? (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline underline-offset-4"
          >
            <BookmarkPlus className="h-3 w-3" />
            存为常用档案
          </button>
        ) : (
          <div className="flex items-center gap-1">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleSave()
                } else if (e.key === 'Escape') {
                  setAdding(false)
                }
              }}
              placeholder="如：本人 / 伴侣"
              maxLength={12}
              autoFocus
              className="h-6 w-24 rounded-md border border-border bg-background px-2 text-[11px] focus:outline-none focus:border-primary"
            />
            <button
              type="button"
              onClick={handleSave}
              aria-label="确认保存档案"
              className="h-6 w-6 inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground"
            >
              <Check className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => setAdding(false)}
              aria-label="取消"
              className="h-6 w-6 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {savedProfiles.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {savedProfiles.map((item) => {
            const isCurrent =
              item.datetime === birthdayDateTime &&
              item.sex === sex &&
              item.cityId === cityId
            return (
              <span
                key={item.id}
                className={`inline-flex items-center rounded-full border text-[11px] transition-colors ${
                  isCurrent
                    ? 'border-primary/60 bg-primary/12 text-primary font-medium'
                    : 'border-border/80 bg-card text-foreground/80 hover:border-primary/40'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (applySavedProfile(item.id)) {
                      toast.success(`已切换至「${item.name}」`)
                    }
                  }}
                  className="px-2.5 py-0.5"
                >
                  {item.name}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!deleteSavedProfile(item.id)) {
                      toast.error('删除失败：无法写入本地存储')
                    }
                  }}
                  aria-label={`删除档案 ${item.name}`}
                  className="pr-1.5 pl-0.5 text-muted-foreground hover:text-destructive"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </span>
            )
          })}
        </div>
      )}
    </div>
  )
}
