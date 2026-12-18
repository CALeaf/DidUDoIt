import { useEffect, useRef, useState } from 'react'
import { format, subDays } from 'date-fns'
import { getColor } from '../colors'
import { isExcluded, parseCheckinTime, toDateStr } from '../utils'

export default function AddCheckin({ store, initialDate, onSaved }) {
  const { activeHabit, excludes, addCheckin, deleteCheckin } = store
  const { hex } = getColor(activeHabit.color)
  const dialog = useRef(null)
  const feedback = useRef(null)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(null)
  const now = new Date()
  const today = toDateStr(now)

  useEffect(() => {
    if (!saved) return
    feedback.current?.scrollIntoView({ block: 'nearest' })
    const timer = setTimeout(() => setSaved(null), 6000)
    return () => clearTimeout(timer)
  }, [saved])

  const open = () => {
    const current = new Date()
    setDate(initialDate || toDateStr(subDays(current, 1)))
    setTime(format(current, 'HH:mm'))
    setError('')
    setSaved(null)
    dialog.current.showModal()
  }

  const save = (event) => {
    event.preventDefault()
    const when = parseCheckinTime(date, time)
    if (!when) {
      setError('Choose a valid local date and time up to now.')
      return
    }
    const entry = addCheckin(when)
    dialog.current.close()
    if (onSaved) onSaved(date)
    else setSaved(entry)
  }

  return (
    <>
      <button onClick={open} aria-haspopup="dialog"
        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full text-sm font-semibold active:opacity-70"
        style={{ color: hex, background: hex + '12' }}>
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M7 3v4m10-4v4M3 10h18m-9 3v5m-2.5-2.5h5" />
        </svg>
        {initialDate ? 'Add check-in' : 'Add past check-in'}
      </button>
      {saved && (
        <div ref={feedback} role="status" className="mt-2 scroll-mb-3 text-sm text-gray-600">
          Saved for {format(new Date(saved.timestamp), 'MMM d, yyyy · HH:mm')}
          <button className="ml-1 px-2 py-1 font-semibold" style={{ color: hex }}
            onClick={() => { deleteCheckin(saved.id); setSaved(null) }}>Undo</button>
        </div>
      )}

      <dialog ref={dialog} aria-label="Add check-in" className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl bg-white p-0 shadow-xl backdrop:bg-black/30"
        onClick={e => { if (e.target === e.currentTarget) dialog.current.close() }}>
        <form onSubmit={save} onChange={() => setError('')} className="p-5 text-left">
          <h2 className="text-lg font-bold text-gray-900">Add check-in</h2>
          <p className="mt-1 mb-5 flex items-center gap-2 text-sm text-gray-500">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ background: hex }} />
            <span className="truncate">{activeHabit.name}</span>
          </p>
          <label className="flex items-center justify-between gap-3 text-sm font-medium text-gray-700">
            Date
            <input type="date" required max={today} value={date} onChange={e => setDate(e.target.value)}
              className="min-w-0 w-44 rounded-xl bg-gray-100 px-3 py-2.5 text-base" />
          </label>
          <label className="flex items-center justify-between gap-3 mt-3 text-sm font-medium text-gray-700">
            Time
            <input type="time" required max={date === today ? format(now, 'HH:mm') : undefined}
              value={time} onChange={e => setTime(e.target.value)}
              className="min-w-0 w-44 rounded-xl bg-gray-100 px-3 py-2.5 text-base" />
          </label>
          {isExcluded(date, excludes) && (
            <p className="mt-3 text-sm text-amber-700">This day will stay exempt after you add a check-in.</p>
          )}
          {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
          <div className="mt-6 flex gap-3 text-sm font-semibold">
            <button type="button" onClick={() => dialog.current.close()}
              className="flex-1 rounded-xl bg-gray-100 py-3 text-gray-600 active:bg-gray-200">Cancel</button>
            <button type="submit" className="flex-1 rounded-xl py-3 text-white active:opacity-80"
              style={{ background: hex }}>Save</button>
          </div>
        </form>
      </dialog>
    </>
  )
}
